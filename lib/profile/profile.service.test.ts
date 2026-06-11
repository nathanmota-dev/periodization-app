import { beforeEach, describe, expect, it, vi } from "vitest";

import type { UserDto, UserPreferencesDto } from "@/lib/auth/dtos";

const { sessionMock, userServiceMock } = vi.hoisted(() => ({
  sessionMock: {
    requireCurrentUser: vi.fn(),
  },
  userServiceMock: {
    updateUserPreferences: vi.fn(),
  },
}));

vi.mock("@/lib/auth/session", () => sessionMock);

vi.mock("@/lib/auth/user.service", () => userServiceMock);

import {
  getAuthenticatedProfileUser,
  getProfile,
  updateProfilePreferences,
} from "./profile.service";

const user: UserDto = {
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

describe("profile.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns the authenticated profile user", async () => {
    sessionMock.requireCurrentUser.mockResolvedValue(user);

    await expect(getAuthenticatedProfileUser()).resolves.toBe(user);
  });

  it("throws an auth error when there is no authenticated user", async () => {
    sessionMock.requireCurrentUser.mockResolvedValue(null);

    await expect(getAuthenticatedProfileUser()).rejects.toMatchObject({
      code: "AUTH_REQUIRED",
      status: 401,
    });
  });

  it("builds the profile response with initial totals", async () => {
    sessionMock.requireCurrentUser.mockResolvedValue(user);

    await expect(getProfile()).resolves.toEqual({
      user,
      totals: {
        workouts: 0,
        validSets: 0,
        prs: 0,
      },
    });
  });

  it("updates preferences through the auth user service", async () => {
    const preferences: UserPreferencesDto = {
      loadUnit: "kg",
      theme: "light",
      defaultRestSeconds: 120,
    };

    userServiceMock.updateUserPreferences.mockResolvedValue(preferences);

    await expect(
      updateProfilePreferences("user_1", {
        theme: "light",
        defaultRestSeconds: 120,
      }),
    ).resolves.toEqual({ preferences });

    expect(userServiceMock.updateUserPreferences).toHaveBeenCalledWith(
      "user_1",
      {
        theme: "light",
        defaultRestSeconds: 120,
      },
    );
  });
});
