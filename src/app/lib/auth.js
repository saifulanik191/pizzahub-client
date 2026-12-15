import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";

// ============ RESILIENT MONGODB CONNECTION (serverless safe) ============
// Age module load e ekta MongoClient banano hoto. Jodi Atlas connection
// ekbar timeout/fail korto, MongoDB driver topology close kore fethto ar
// same warm instance e shob request "MongoTopologyClosedError" dito.
// Ekhon client lazy connect hoy, fail korle notun client diye retry kore,
// ar globalThis e cache thake jate warm invocation reuse korte pare.
const DB_NAME = "pizzahub";

const mongoState =
  globalThis.__pizzahubMongoState ||
  (globalThis.__pizzahubMongoState = {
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
  emailAndPassword: {
    enabled: true,
  },
  user: {
    additionalFields: {
      role: {
        type: ["customer", "vendor", "admin"],
        required: true,
        input: true,
      },
      premium: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false, // security: যাতে কেউ API কল করে নিজেকে premium বানাতে না পারে
      },
    },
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
            path.includes("sign-up") || path.includes("sign-in/social");

          // Public registration theke admin account toiri HOTE PARBE NA
          if (isPublicSignup && data.role !== "vendor" && data.role !== "customer") {
            return { data: { ...data, role: "customer" } };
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
      mapProfileToUser: () => ({ role: "customer" }),
    },
  },

  plugins: [jwt()],

  session: {
    cookieCache: {
      enabled: true,
      strategy: "jwt",
      maxAge: 7 * 24 * 60 * 60, // 7 days
    },
  },
});
