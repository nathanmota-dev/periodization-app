import { beforeEach, describe, expect, it, vi } from "vitest";

const { dbMock, sessionMock } = vi.hoisted(() => ({
  dbMock: {
    delete: vi.fn(),
  },
  sessionMock: {
    getCurrentUser: vi.fn(),
  },
}));

vi.mock("@/lib/db", () => ({
  db: dbMock,
}));

vi.mock("./session", () => sessionMock);

import {
  authCookieNames,
  getMe,
  logoutCurrentSession,
  sessionCookieNames,
} from "./auth.service";

function mockDelete() {
  const where = vi.fn().mockResolvedValue(undefined);

  dbMock.delete.mockReturnValue({ where });

  return { where };
}

function cookieStore(values: Record<string, string>) {
  return {
    get(name: string) {
      const value = values[name];

      return value ? { value } : undefined;
    },
  };
}

describe("auth.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns the current user in the /me payload", async () => {
    const user = {
      id: "user_1",
      name: "Nathan",
      initials: "N",
      email: "nathan@example.com",
      role: "user",
      preferences: {
        loadUnit: "kg",
        theme: "dark",
        defaultRestSeconds: 90,
      },
    };

    sessionMock.getCurrentUser.mockResolvedValue(user);

    await expect(getMe()).resolves.toEqual({ user });
  });

  it("does not hit the database when logout has no session cookie", async () => {
    await expect(logoutCurrentSession(cookieStore({}))).resolves.toEqual({
      success: true,
    });

    expect(dbMock.delete).not.toHaveBeenCalled();
  });

  it("deletes the current database session for a regular session cookie", async () => {
    const { where } = mockDelete();

    await expect(
      logoutCurrentSession(
        cookieStore({
          [sessionCookieNames[0]]: "session-token",
        }),
      ),
    ).resolves.toEqual({ success: true });

    expect(dbMock.delete).toHaveBeenCalledTimes(1);
    expect(where).toHaveBeenCalledTimes(1);
  });

  it("deletes all matching database sessions when secure and regular cookies exist", async () => {
    const { where } = mockDelete();

    await logoutCurrentSession(
      cookieStore({
        [sessionCookieNames[0]]: "regular-token",
        [sessionCookieNames[1]]: "secure-token",
      }),
    );

    expect(dbMock.delete).toHaveBeenCalledTimes(1);
    expect(where).toHaveBeenCalledTimes(1);
  });

  it("exposes every cookie that the logout route must clear", () => {
    expect(authCookieNames).toEqual([
      "next-auth.session-token",
      "__Secure-next-auth.session-token",
      "next-auth.callback-url",
      "__Secure-next-auth.callback-url",
      "next-auth.csrf-token",
      "__Host-next-auth.csrf-token",
    ]);
  });
});
