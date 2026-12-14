import { beforeEach, describe, expect, it, vi } from "vitest";

import type { UserDto, UserPreferencesDto } from "@/lib/auth/dtos";

const { sessionMock, statisticsMock, userServiceMock } = vi.hoisted(() => ({
  sessionMock: {
    requireCurrentUser: vi.fn(),
  },
  statisticsMock: {
    getTrainingTotals: vi.fn(),
  },
  userServiceMock: {
    updateUserPreferences: vi.fn(),
  },
}));

vi.mock("@/lib/auth/session", () => sessionMock);

vi.mock("@/lib/auth/user.service", () => userServiceMock);

vi.mock("@/lib/dashboard/dashboard-statistics.service", () => statisticsMock);

import {
  getAuthenticatedProfileUser,
  getProfile,
  updateProfilePreferences,
} from "./profile.service";

const user: UserDto = {
  id: "user_1",
  name: "Nathan",
  initials: "N",
  image: null,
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

  it("builds the profile response with the user's training totals", async () => {
    const totals = { workouts: 31, validSets: 356, prs: 16 };

    sessionMock.requireCurrentUser.mockResolvedValue(user);
    statisticsMock.getTrainingTotals.mockResolvedValue(totals);

    await expect(getProfile()).resolves.toEqual({
      user,
      totals,
    });
    expect(statisticsMock.getTrainingTotals).toHaveBeenCalledWith("user_1");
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
