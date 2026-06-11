import { DrizzleAdapter } from "@auth/drizzle-adapter";
import type { Adapter } from "next-auth/adapters";
import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

import { db } from "@/lib/db";
import {
  accounts,
  authenticators,
  sessions,
  users,
  verificationTokens,
} from "@/lib/db/schema";

import {
  getUserById,
  syncUserRole,
  syncUserRoleById,
  toUserDto,
} from "./user.service";

type GoogleProfile = {
  email?: string;
  email_verified?: boolean;
};

function requiredEnv(name: string) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

export const authOptions = {
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
    sessionsTable: sessions,
    verificationTokensTable: verificationTokens,
    authenticatorsTable: authenticators,
  }) as Adapter,
  session: {
    strategy: "database",
  },
  pages: {
    signIn: "/",
  },
  providers: [
    GoogleProvider({
      clientId: requiredEnv("GOOGLE_CLIENT_ID"),
      clientSecret: requiredEnv("GOOGLE_CLIENT_SECRET"),
    }),
  ],
  callbacks: {
    async signIn({ account, profile }) {
      if (account?.provider !== "google") {
        return false;
      }

      const googleProfile = profile as GoogleProfile | undefined;

      return Boolean(googleProfile?.email) && googleProfile?.email_verified !== false;
    },
    async session({ session, user }) {
      if (!session.user || !user?.id) {
        return session;
      }

      const storedUser = await getUserById(user.id);

      if (!storedUser) {
        return session;
      }

      const syncedUser = await syncUserRole(storedUser);
      const userDto = toUserDto(syncedUser);

      session.user.id = userDto.id;
      session.user.name = userDto.name;
      session.user.email = userDto.email;
      session.user.image = syncedUser.image;
      session.user.role = userDto.role;
      session.user.preferences = userDto.preferences;

      return session;
    },
  },
  events: {
    async createUser({ user }) {
      if (user.id && user.email) {
        await syncUserRoleById(user.id, user.email);
      }
    },
    async signIn({ user }) {
      if (user.id && user.email) {
        await syncUserRoleById(user.id, user.email);
      }
    },
  },
} satisfies NextAuthOptions;
