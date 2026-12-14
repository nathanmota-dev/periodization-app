import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Session } from "next-auth";
import type { UserRow } from "@/lib/db/schema";

const { adapterMock, dbMock, googleProviderMock, userServiceMock } = vi.hoisted(
  () => {
    process.env.GOOGLE_CLIENT_ID = "google-client-id";
    process.env.GOOGLE_CLIENT_SECRET = "google-client-secret";

    return {
      adapterMock: vi.fn(() => ({ name: "drizzle-adapter" })),
      dbMock: {},
      googleProviderMock: vi.fn((config) => ({
        id: "google",
        name: "Google",
        type: "oauth",
        config,
      })),
      userServiceMock: {
        getUserById: vi.fn(),
        syncUserRole: vi.fn(),
        syncUserRoleById: vi.fn(),
        toUserDto: vi.fn(),
      },
    };
  },
);

vi.mock("@/lib/db", () => ({
  db: dbMock,
}));

vi.mock("@auth/drizzle-adapter", () => ({
  DrizzleAdapter: adapterMock,
}));

vi.mock("next-auth/providers/google", () => ({
  default: googleProviderMock,
}));

vi.mock("./user.service", () => userServiceMock);

import { authOptions } from "./options";

function makeStoredUser(overrides: Partial<UserRow> = {}): UserRow {
  return {
    id: "user_1",
    name: "Nathan Mota",
    email: "nathan@example.com",
    emailVerified: null,
    image: "https://example.com/avatar.png",
    role: "user",
    loadUnit: "kg",
    theme: "dark",
    defaultRestSeconds: 90,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
    ...overrides,
  };
}

describe("auth options", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("configures Drizzle adapter, database sessions, custom sign-in page and Google provider", () => {
    expect(authOptions.adapter).toEqual({ name: "drizzle-adapter" });
    expect(authOptions.providers).toEqual([
      expect.objectContaining({
        id: "google",
        config: {
          clientId: "google-client-id",
          clientSecret: "google-client-secret",
        },
      }),
    ]);
    expect(authOptions.session).toEqual({ strategy: "database" });
    expect(authOptions.pages).toEqual({ signIn: "/" });
  });

  it("only accepts verified Google profiles with an email", async () => {
    const signIn = authOptions.callbacks?.signIn;

    await expect(
      signIn?.({
        account: { provider: "google" },
        profile: { email: "nathan@example.com", email_verified: true },
      } as never),
    ).resolves.toBe(true);
    await expect(
      signIn?.({
        account: { provider: "github" },
        profile: { email: "nathan@example.com", email_verified: true },
      } as never),
    ).resolves.toBe(false);
    await expect(
      signIn?.({
        account: { provider: "google" },
        profile: { email: "nathan@example.com", email_verified: false },
      } as never),
    ).resolves.toBe(false);
    await expect(
      signIn?.({
        account: { provider: "google" },
        profile: { email_verified: true },
      } as never),
    ).resolves.toBe(false);
  });

  it("adds the stored user role, preferences and image to the session", async () => {
    const storedUser = makeStoredUser();
    const syncedUser = makeStoredUser({ role: "admin" });
    const session: Session = {
      expires: "2026-12-31T00:00:00.000Z",
      user: {
        name: "Outdated",
        email: "old@example.com",
        image: null,
      },
    };

    userServiceMock.getUserById.mockResolvedValue(storedUser);
    userServiceMock.syncUserRole.mockResolvedValue(syncedUser);
    userServiceMock.toUserDto.mockReturnValue({
      id: "user_1",
      name: "Nathan Mota",
      initials: "NM",
      image: "https://example.com/avatar.png",
      email: "nathan@example.com",
      role: "admin",
      preferences: {
        loadUnit: "kg",
        theme: "dark",
        defaultRestSeconds: 90,
      },
    });

    const result = await authOptions.callbacks?.session?.({
      session,
      user: { id: "user_1" },
    } as never);

    expect(userServiceMock.getUserById).toHaveBeenCalledWith("user_1");
    expect(userServiceMock.syncUserRole).toHaveBeenCalledWith(storedUser);
    expect(result?.user).toEqual({
      id: "user_1",
      name: "Nathan Mota",
      email: "nathan@example.com",
      image: "https://example.com/avatar.png",
      role: "admin",
      preferences: {
        loadUnit: "kg",
        theme: "dark",
        defaultRestSeconds: 90,
      },
    });
  });

  it("leaves the session unchanged when the user is missing from the database", async () => {
    const session: Session = {
      expires: "2026-12-31T00:00:00.000Z",
      user: {
        name: "Nathan",
        email: "nathan@example.com",
        image: null,
      },
    };

    userServiceMock.getUserById.mockResolvedValue(null);

    await expect(
      authOptions.callbacks?.session?.({
        session,
        user: { id: "missing" },
      } as never),
    ).resolves.toBe(session);

    expect(userServiceMock.syncUserRole).not.toHaveBeenCalled();
  });

  it("syncs roles after user creation and sign-in events", async () => {
    await authOptions.events?.createUser?.({
      user: { id: "user_1", email: "nathan@example.com" },
    } as never);
    await authOptions.events?.signIn?.({
      user: { id: "user_1", email: "nathan@example.com" },
    } as never);

    expect(userServiceMock.syncUserRoleById).toHaveBeenCalledTimes(2);
    expect(userServiceMock.syncUserRoleById).toHaveBeenCalledWith(
      "user_1",
      "nathan@example.com",
    );
  });
});
