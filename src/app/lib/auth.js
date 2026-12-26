import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";

// ============ RESILIENT MONGODB CONNECTION (serverless safe) ============
// Age module load e ekta MongoClient banano hoto. Jodi Atlas connection
// ekbar timeout/fail korto, MongoDB driver topology close kore fethto ar
// same warm instance e shob request "MongoTopologyClosedError" dito.
// Ekhon client lazy connect hoy, fail korle notun client diye retry kore,
// ar globalThis e cache thake jate warm invocation reuse korte pare.
const DB_NAME = process.env.MONGODB_DB_NAME || "bechakena";

const PASSWORD_POLICY_REGEX = /^(?=.*[a-z])(?=.*[A-Z]).{6,128}$/;

const mongoState =
  globalThis.__bechakenaMongoState ||
  (globalThis.__bechakenaMongoState = {
    client: null,
    connecting: null,
  });

const isRetryableMongoError = (error) => {
  const name = error?.name || "";

  return (
    name === "MongoTopologyClosedError" ||
    name === "MongoServerSelectionError" ||
    name === "MongoNetworkError" ||
    name === "MongoNetworkTimeoutError" ||
    name === "MongoNotConnectedError" ||
    name === "MongoPoolClearedError"
  );
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const connectNewClient = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) throw new Error("MONGODB_URI is not set");

  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 5000,
    maxPoolSize: 10,
  });

  try {
    await client.connect();
    return client;
  } catch (error) {
    try {
      await client.close();
    } catch {
      // ignore close errors on a failed client
    }
    throw error;
  }
};

const getConnectedClient = async () => {
  if (mongoState.client) return mongoState.client;

  if (!mongoState.connecting) {
    mongoState.connecting = connectNewClient()
      .then((client) => {
        mongoState.client = client;
        return client;
      })
      .finally(() => {
        mongoState.connecting = null;
      });
  }

  return mongoState.connecting;
};

const invalidateClient = async (client) => {
  if (client && mongoState.client === client) {
    mongoState.client = null;
  }

  if (client) {
    try {
      await client.close();
    } catch {
      // ignore close errors
    }
  }
};

// Operation wrapper: closed/timed-out topology hole fresh client diye
// ekbar retry kore. Onno error (duplicate key, validation etc.) direct throw.
async function runWithRetry(operation) {
  let lastError;

  for (let attempt = 0; attempt < 2; attempt++) {
    let client;

    try {
      client = await getConnectedClient();
      return await operation(client.db(DB_NAME));
    } catch (error) {
      lastError = error;

      if (attempt === 0 && isRetryableMongoError(error)) {
        await invalidateClient(client);
        await sleep(300);
        continue;
      }

      throw error;
    }
  }

  throw lastError;
}

// Better Auth adapter only uses db.collection(name).<method>(...), tai
// proxy db prottek call e fresh/connected client er db use kore.
// Cursor-returning methods (aggregate/find/listIndexes) sync cursor return
// kore, tai segulo ke lazy cursor proxy banano hoy (e.g. aggregate().toArray()).
const collectionProxyCache = new Map();

const CURSOR_METHODS = new Set(["aggregate", "find", "listIndexes"]);
const CURSOR_TERMINALS = new Set([
  "toArray",
  "next",
  "hasNext",
  "forEach",
  "close",
]);

const makeLazyCursor = (buildCursor) => {
  const steps = [];

  const materialize = (terminalMethod, terminalArgs) =>
    runWithRetry(async (db) => {
      let cursor = buildCursor(db);

      for (const [method, args] of steps) {
        cursor = cursor[method](...args);
      }

      return await cursor[terminalMethod](...terminalArgs);
    });

  const cursor = new Proxy(
    {},
    {
      get(_target, prop) {
        if (typeof prop !== "string") return undefined;

        if (prop === "then" || prop === "catch" || prop === "finally") {
          return undefined;
        }

        if (CURSOR_TERMINALS.has(prop)) {
          return (...args) => materialize(prop, args);
        }

        return (...args) => {
          steps.push([prop, args]);
          return cursor;
        };
      },
    },
  );

  return cursor;
};

const getCollectionProxy = (name) => {
  if (!collectionProxyCache.has(name)) {
    collectionProxyCache.set(
      name,
      new Proxy(
        {},
        {
          get(_target, prop) {
            if (typeof prop !== "string") return undefined;

            return (...args) => {
              if (CURSOR_METHODS.has(prop)) {
                return makeLazyCursor((db) =>
                  db.collection(name)[prop](...args),
                );
              }

              return runWithRetry((db) => {
                const collection = db.collection(name);
                const method = collection[prop];

                if (typeof method !== "function") {
                  throw new Error(
                    `Unsupported MongoDB collection method: ${prop}`,
                  );
                }

                return method.apply(collection, args);
              });
            };
          },
        },
      ),
    );
  }

  return collectionProxyCache.get(name);
};

const db = new Proxy(
  {},
  {
    get(_target, prop) {
      if (prop === "collection") {
        return (name) => getCollectionProxy(String(name));
      }

      return undefined;
    },
  },
);

export const auth = betterAuth({
  // NOTE: client option intentionally omitted (transactions off) so the
  // adapter goes through the resilient db proxy above.
  database: mongodbAdapter(db),
  // Phase 04: users live in the canonical "users" collection (shared with
  // the Express marketplace API). Run bechakena-server/migrate-phase04.mjs
  // to copy existing Better Auth "user" documents before deploying.
  emailAndPassword: {
    enabled: true,
    // Phase 03 policy: minimum 6 characters (Better Auth default is 8),
    // plus at least one uppercase and one lowercase letter enforced in
    // the before hook below.
    minPasswordLength: 6,
    maxPasswordLength: 128,
  },
  user: {
    modelName: "users",
    additionalFields: {
      // Canonical roles: user (Buyer), seller, admin. Legacy "customer"
      // and "vendor" records are normalized in app/server code until the
      // dedicated database migration runs.
      role: {
        type: ["user", "seller", "admin"],
        required: true,
        defaultValue: "user",
        input: true,
      },
      sellerStatus: {
        type: ["pending", "approved", "rejected"],
        required: false,
        defaultValue: null,
        input: false, // security: never accepted from client; set only by signup hook / admin API
      },
      premium: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false, // security: যাতে কেউ API কল করে নিজেকে premium বানাতে না পারে
      },
      // Phase 07: buyer profile management (editable from the account
      // settings modal via authClient.updateUser).
      phone: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      address: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
    },
  },
  // ============ SERVER-SIDE SIGNUP VALIDATION ============
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;

      const password = ctx.body?.password;
      if (
        typeof password !== "string" ||
        !PASSWORD_POLICY_REGEX.test(password)
      ) {
        throw APIError.from("BAD_REQUEST", {
          code: "INVALID_PASSWORD_POLICY",
          message:
            "Password must be 6-128 characters long and include at least one uppercase letter and one lowercase letter.",
        });
      }
    }),
  },
  // ============ SECURITY HOOKS ============
  // Doc: "Admin accounts must not be created through public registration"
  // ar "Users must not be able to change their own role or subscription
  // status through profile updates". Role input:true thakleo ei duto
  // hook database-level e enforce kore.
  databaseHooks: {
    user: {
      create: {
        async before(data, context) {
          const path = context?.path || "";
          const isPublicSignup =
            path.includes("sign-up") ||
            path.includes("sign-in/social") ||
            path.includes("callback") ||
            path.includes("oauth") ||
            path.includes("link-account");

          // Public registration can only create a buyer or a pending seller.
          // Any client-supplied role (including "admin", arbitrary values,
          // "customer", "vendor") is overwritten server-side.
          if (isPublicSignup) {
            const isSeller = data.role === "seller";
            return {
              data: {
                ...data,
                role: isSeller ? "seller" : "user",
                sellerStatus: isSeller ? "pending" : null,
              },
            };
          }

          // Even for non-public flows, a seller account must never be
          // created as implicitly approved.
          if (data.role === "seller") {
            return {
              data: {
                ...data,
                sellerStatus:
                  data.sellerStatus === "approved" ? "approved" : "pending",
              },
            };
          }

          return { data };
        },
      },
      update: {
        // Profile update e role / premium / subscription field ALREADY
        // thakleo strip kore dey — user nije change korte parbe na.
        async before(data) {
          const safe = { ...data };
          delete safe.role;
          delete safe.sellerStatus;
          delete safe.premium;
          delete safe.plan;
          delete safe.subscriptionId;
          delete safe.stripeCustomerId;
          delete safe.isBlocked;
          return { data: safe };
        },
      },
    },
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      mapProfileToUser: () => ({ role: "user", sellerStatus: null }),
    },
  },

  plugins: [
    // Better Auth 1.7 JWT plugin signs EdDSA tokens by default and defaults
    // iss/aud to BETTER_AUTH_URL. Keep the payload minimal and explicit;
    // the Express backend verifies iss/aud/JWKS then re-reads the user from
    // the database so stale role/sellerStatus claims can never authorize.
    jwt({
      jwt: {
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          sellerStatus: user.sellerStatus ?? null,
        }),
      },
    }),
  ],

  session: {
    expiresIn: 60 * 60 * 24 * 7, // persistent session for 7 days
    updateAge: 60 * 60 * 24,
    // Cookie cache disabled on purpose: admin approval / role changes must
    // be visible immediately on the next session/token read. The database
    // session cookie still keeps users logged in across refreshes.
    cookieCache: {
      enabled: false,
    },
  },
});
