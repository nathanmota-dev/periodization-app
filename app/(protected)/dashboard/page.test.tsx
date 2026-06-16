import { isValidElement, type ReactNode } from "react";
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

function collectText(node: ReactNode): string[] {
  if (node === null || node === undefined || typeof node === "boolean") {
    return [];
  }

  if (typeof node === "string" || typeof node === "number") {
    return [String(node)];
  }

  if (Array.isArray(node)) {
    return node.flatMap(collectText);
  }

  if (isValidElement(node)) {
    const props = node.props as { children?: ReactNode };

    return collectText(props.children);
  }

  return [];
}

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

describe("Dashboard page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("fetch", vi.fn());
    mockRequestHeaders();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("loads dashboard data from the API", async () => {
    mockFetchResponse(dashboardPayload);

    const result = await Dashboard();
    const text = collectText(result);

    expect(text.join("")).toContain("Bom dia, Ana");
    expect(text.join("")).toContain("72");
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
