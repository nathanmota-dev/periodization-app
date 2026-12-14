import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { dashboardServiceMock, navigationMock, sessionsServiceMock } = vi.hoisted(() => ({
  navigationMock: {
    redirect: vi.fn((path: string) => {
      throw new Error(`redirect:${path}`);
    }),
    useRouter: vi.fn(() => ({
      push: vi.fn(),
      refresh: vi.fn(),
    })),
  },
  dashboardServiceMock: {
    getDashboard: vi.fn(),
    getStatsOverview: vi.fn(),
  },
  sessionsServiceMock: {
    getActiveWorkoutSession: vi.fn(),
    listWorkoutSessions: vi.fn(),
  },
}));

vi.mock("next/navigation", () => navigationMock);
vi.mock("@/lib/dashboard/dashboard-statistics.service", () => dashboardServiceMock);
vi.mock("@/lib/workouts/workout-sessions.service", () => sessionsServiceMock);

import { unauthorizedError } from "@/lib/api/errors";

import Dashboard from "./page";

const dashboardPayload = {
  greetingName: "Ana",
  todayWorkout: {
    templateId: "template_1",
    slug: "upper-a",
    name: "Upper A",
    focus: "Peito & Costas",
    exerciseCount: 6,
    lastValidSetCount: 18,
    estimatedDurationMinutes: 65,
  },
  weekSummary: {
    workoutsCompleted: 4,
    targetWorkoutDays: 5,
    validSets: 72,
  },
  recentWorkouts: [
    {
      sessionId: "session_1",
      templateName: "Upper A",
      focus: "Peito & Costas",
      validSetCount: 18,
      dateLabel: "Ontem",
      prCount: 2,
    },
  ],
};

describe("Dashboard page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers({ now: new Date("2026-06-17T12:00:00.000Z") });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("loads dashboard data from the services", async () => {
    dashboardServiceMock.getDashboard.mockResolvedValue(dashboardPayload);
    dashboardServiceMock.getStatsOverview.mockResolvedValue({
      period: "week",
      frequency: { workoutsCompleted: 4, targetWorkoutDays: 5 },
      validSets: { total: 72 },
      weeklyValidSetsChart: [],
      muscleGroupDistribution: [],
      recentPr: null,
    });
    sessionsServiceMock.getActiveWorkoutSession.mockResolvedValue({
      session: null,
    });
    sessionsServiceMock.listWorkoutSessions.mockResolvedValue({
      summary: { workoutsInPeriod: 0, validSetsInPeriod: 0, prsInPeriod: 0 },
      sessions: [],
    });

    const result = await Dashboard();
    const html = renderToStaticMarkup(result);

    expect(html).toContain("Bom dia, Ana");
    expect(html).toContain("Upper A");
    expect(html).toContain("72");
    expect(html).toContain("/history/session_1");
    expect(sessionsServiceMock.listWorkoutSessions).toHaveBeenCalledWith({
      period: "7d",
    });
    expect(dashboardServiceMock.getStatsOverview).toHaveBeenCalledWith({
      period: "week",
    });
    expect(navigationMock.redirect).not.toHaveBeenCalled();
  });

  it("redirects when the user is not authenticated", async () => {
    dashboardServiceMock.getDashboard.mockRejectedValue(unauthorizedError());

    await expect(Dashboard()).rejects.toThrow("redirect:/");

    expect(navigationMock.redirect).toHaveBeenCalledWith("/");
  });
});
