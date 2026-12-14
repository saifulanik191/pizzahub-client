import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";

const client = new MongoClient(process.env.MONGODB_URI);
const db = client.db("pizzahub");

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),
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
