import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "@/lib/api/errors";

const { dashboardServiceMock } = vi.hoisted(() => ({
  dashboardServiceMock: {
    getDashboard: vi.fn(),
  },
}));

vi.mock(
  "@/lib/dashboard/dashboard-statistics.service",
  () => dashboardServiceMock,
);

import { GET } from "./route";

describe("GET /api/dashboard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns the authenticated dashboard summary", async () => {
    const dashboard = {
      greetingName: "Nathan",
      todayWorkout: null,
      weekSummary: {
        workoutsCompleted: 0,
        targetWorkoutDays: 5,
        validSets: 0,
      },
      recentWorkouts: [],
    };

    dashboardServiceMock.getDashboard.mockResolvedValue(dashboard);

    const response = await GET();

    expect(dashboardServiceMock.getDashboard).toHaveBeenCalledOnce();
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual(dashboard);
  });

  it("serializes dashboard service errors", async () => {
    dashboardServiceMock.getDashboard.mockRejectedValue(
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
