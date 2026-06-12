import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "@/lib/api/errors";

const { dashboardServiceMock } = vi.hoisted(() => ({
  dashboardServiceMock: {
    getStatsOverview: vi.fn(),
  },
}));

vi.mock(
  "@/lib/dashboard/dashboard-statistics.service",
  () => dashboardServiceMock,
);

import { GET } from "./route";

describe("GET /api/stats/overview", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("parses the selected stats period", async () => {
    const overview = {
      period: "month",
      frequency: {
        workoutsCompleted: 0,
        targetWorkoutDays: 5,
      },
      validSets: {
        total: 0,
      },
      weeklyValidSetsChart: [],
      muscleGroupDistribution: [],
      recentPr: null,
    };

    dashboardServiceMock.getStatsOverview.mockResolvedValue(overview);

    const response = await GET(
      new Request("http://localhost/api/stats/overview?period=month"),
    );

    expect(dashboardServiceMock.getStatsOverview).toHaveBeenCalledWith({
      period: "month",
    });
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual(overview);
  });

  it("defaults the period to week", async () => {
    dashboardServiceMock.getStatsOverview.mockResolvedValue({
      period: "week",
      frequency: {
        workoutsCompleted: 0,
        targetWorkoutDays: 5,
      },
      validSets: {
        total: 0,
      },
      weeklyValidSetsChart: [],
      muscleGroupDistribution: [],
      recentPr: null,
    });

    const response = await GET(
      new Request("http://localhost/api/stats/overview"),
    );

    expect(dashboardServiceMock.getStatsOverview).toHaveBeenCalledWith({
      period: "week",
    });
    expect(response.status).toBe(200);
  });

  it("returns validation errors for invalid periods", async () => {
    const response = await GET(
      new Request("http://localhost/api/stats/overview?period=year"),
    );

    expect(dashboardServiceMock.getStatsOverview).not.toHaveBeenCalled();
    expect(response.status).toBe(422);
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "REQUEST_VALIDATION_FAILED",
      },
    });
  });

  it("serializes stats service errors", async () => {
    dashboardServiceMock.getStatsOverview.mockRejectedValue(
      new ApiError({
        code: "AUTH_REQUIRED",
        message: "Authentication required.",
        status: 401,
      }),
    );

    const response = await GET(
      new Request("http://localhost/api/stats/overview"),
    );

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "AUTH_REQUIRED",
      },
    });
  });
});
