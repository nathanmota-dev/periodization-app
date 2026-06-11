import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "@/lib/api/errors";

const { profileServiceMock } = vi.hoisted(() => ({
  profileServiceMock: {
    getProfile: vi.fn(),
  },
}));

vi.mock("@/lib/profile/profile.service", () => profileServiceMock);

import { GET } from "./route";

describe("GET /api/profile", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns the authenticated profile", async () => {
    const profile = {
      user: {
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
      },
      totals: {
        workouts: 0,
        validSets: 0,
        prs: 0,
      },
    };

    profileServiceMock.getProfile.mockResolvedValue(profile);

    const response = await GET();

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual(profile);
  });

  it("serializes profile service errors", async () => {
    profileServiceMock.getProfile.mockRejectedValue(
      new ApiError({
        code: "AUTH_REQUIRED",
        message: "Authentication required.",
        status: 401,
      }),
    );

    const response = await GET();

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "AUTH_REQUIRED",
      },
    });
  });
});
