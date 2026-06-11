import { eq, inArray } from "drizzle-orm";

import { db } from "@/lib/db";
import { sessions } from "@/lib/db/schema";

import type { GetMeResponseDto, LogoutResponseDto } from "./dtos";
import { getCurrentUser } from "./session";

type CookieReader = {
  get(name: string): { value: string } | undefined;
};

export const sessionCookieNames = [
  "next-auth.session-token",
  "__Secure-next-auth.session-token",
];

export const authCookieNames = [
  ...sessionCookieNames,
  "next-auth.callback-url",
  "__Secure-next-auth.callback-url",
  "next-auth.csrf-token",
  "__Host-next-auth.csrf-token",
];

export async function getMe(): Promise<GetMeResponseDto> {
  return {
    user: await getCurrentUser(),
  };
}

export async function logoutCurrentSession(
  cookieStore: CookieReader,
): Promise<LogoutResponseDto> {
  const sessionTokens = sessionCookieNames
    .map((name) => cookieStore.get(name)?.value)
    .filter((value): value is string => Boolean(value));

  if (sessionTokens.length === 1) {
    await db
      .delete(sessions)
      .where(eq(sessions.sessionToken, sessionTokens[0]));
  }

  if (sessionTokens.length > 1) {
    await db
      .delete(sessions)
      .where(inArray(sessions.sessionToken, sessionTokens));
  }

  return { success: true };
}
