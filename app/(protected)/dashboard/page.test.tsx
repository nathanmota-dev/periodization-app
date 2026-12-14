import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { headersMock, navigationMock } = vi.hoisted(() => ({
  headersMock: {
    headers: vi.fn(),
  },
  navigationMock: {
    redirect: vi.fn((path: string) => {
      throw new Error(`redirect:${path}`);
    }),
    useRouter: vi.fn(() => ({
      push: vi.fn(),
      refresh: vi.fn(),
    })),
  },
}));

vi.mock("next/headers", () => headersMock);

vi.mock("next/navigation", () => navigationMock);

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

function mockRequestHeaders() {
  headersMock.headers.mockResolvedValue({
    get: (key: string) => {
      const values: Record<string, string> = {
        cookie: "next-auth.session-token=session_1",
        host: "localhost",
        "x-forwarded-proto": "http",
      };

      return values[key] ?? null;
    },
  });
}

function mockFetchResponse(body: unknown, init?: ResponseInit) {
  vi.mocked(fetch).mockResolvedValue(
    new Response(JSON.stringify(body), {
      headers: {
        "content-type": "application/json",
      },
      status: 200,
      ...init,
    }),
  );
}

function mockApi(bodyByPath: Record<string, unknown>) {
  vi.mocked(fetch).mockImplementation(async (input) => {
    const { pathname, search } = new URL(String(input));
    const body = bodyByPath[`${pathname}${search}`];

    if (body === undefined) {
      throw new Error(`Unexpected request: ${pathname}${search}`);
    }

    return Response.json(body);
  });
}

describe("Dashboard page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("fetch", vi.fn());
    mockRequestHeaders();
    vi.useFakeTimers({ now: new Date("2026-06-17T12:00:00.000Z") });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("loads dashboard data from the API", async () => {
    mockApi({
      "/api/dashboard": dashboardPayload,
      "/api/workout-sessions/active": { session: null },
      "/api/stats/overview?period=week": {
        period: "week",
        frequency: { workoutsCompleted: 4, targetWorkoutDays: 5 },
        validSets: { total: 72 },
        weeklyValidSetsChart: [],
        muscleGroupDistribution: [],
        recentPr: null,
      },
      "/api/workout-sessions?period=7d": {
        summary: { workoutsInPeriod: 0, validSetsInPeriod: 0, prsInPeriod: 0 },
        sessions: [],
      },
    });

    const result = await Dashboard();
    const html = renderToStaticMarkup(result);

    expect(html).toContain("Bom dia, Ana");
    expect(html).toContain("Upper A");
    expect(html).toContain("72");
    expect(html).toContain("/history/session_1");
    expect(fetch).toHaveBeenCalledWith("http://localhost/api/dashboard", {
      cache: "no-store",
      headers: expect.objectContaining({
        cookie: "next-auth.session-token=session_1",
      }),
    });
    expect(navigationMock.redirect).not.toHaveBeenCalled();
  });

  it("redirects when the dashboard API returns unauthorized", async () => {
    mockFetchResponse(
      {
        error: {
          code: "AUTH_REQUIRED",
          message: "Authentication required.",
        },
      },
      { status: 401 },
    );

    await expect(Dashboard()).rejects.toThrow("redirect:/");

    expect(navigationMock.redirect).toHaveBeenCalledWith("/");
  });
});
