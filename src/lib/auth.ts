import { eq } from "drizzle-orm";
import { betterAuth } from "better-auth/minimal";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { APIError } from "better-auth/api";
import { db } from "@/src/db";
import {
  accounts,
  auditTrails,
  schema,
  sessions,
  users,
  verifications,
} from "@/src/db/schema";
import { env } from "@/src/lib/env";

export const auth = betterAuth({
  appName: "SIPADU",
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      ...schema,
      user: users,
      session: sessions,
      account: accounts,
      verification: verifications,
    },
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },
  user: {
    modelName: "users",
    additionalFields: {
      whatsapp: {
        type: "string",
        required: false,
      },
      role: {
        type: "string",
        required: true,
        defaultValue: "PETUGAS_ARSIP",
        input: false,
      },
      status: {
        type: "string",
        required: true,
        defaultValue: "AKTIF",
        input: false,
      },
    },
  },
  session: {
    modelName: "sessions",
    expiresIn: 60 * 60 * 8,
    updateAge: 60 * 60,
  },
  account: {
    modelName: "accounts",
  },
  verification: {
    modelName: "verifications",
  },
  advanced: {
    database: {
      generateId: "uuid",
    },
    useSecureCookies: process.env.NODE_ENV === "production",
  },
  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          const [user] = await db
            .select({ status: users.status })
            .from(users)
            .where(eq(users.id, session.userId))
            .limit(1);

          if (!user || user.status !== "AKTIF") {
            throw new APIError("FORBIDDEN", {
              message: "Akun tidak aktif. Hubungi administrator sistem.",
            });
          }
          return { data: session };
        },
        after: async (session) => {
          await db.insert(auditTrails).values({
            userId: session.userId,
            aktivitas: "Login ke sistem",
            modul: "Autentikasi",
            ipAddress: session.ipAddress,
            browser: session.userAgent,
          });
        },
      },
    },
  },
  plugins: [nextCookies()],
});

export type AuthSession = typeof auth.$Infer.Session;

export type AppRole = "admin" | "user";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: AppRole;
  databaseRole: "PIMPINAN" | "PETUGAS_ARSIP";
  title: string;
  whatsapp?: string | null;
};

export function toSessionUser(session: AuthSession): SessionUser {
  const databaseRole =
    session.user.role === "PIMPINAN" ? "PIMPINAN" : "PETUGAS_ARSIP";

  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    role: databaseRole === "PIMPINAN" ? "admin" : "user",
    databaseRole,
    title: databaseRole === "PIMPINAN" ? "Pimpinan" : "Petugas Arsip",
    whatsapp: session.user.whatsapp,
  };
}
