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

import History from "./page";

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

describe("History page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("fetch", vi.fn());
    mockRequestHeaders();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("loads completed workout sessions using the requested period", async () => {
    mockFetchResponse({
      summary: {
        workoutsInPeriod: 3,
        validSetsInPeriod: 48,
        prsInPeriod: 2,
      },
      sessions: [
        {
          id: "session_1",
          templateName: "Lower A",
          focus: "Quadriceps",
          completedAt: "2026-06-15T18:00:00.000Z",
          dateLabel: "Hoje",
          durationMinutes: 68,
          validSetCount: 18,
          prCount: 2,
        },
      ],
    });

    const result = await History({
      searchParams: Promise.resolve({ period: "30d" }),
    });
    const html = renderToStaticMarkup(result);

    expect(html).toContain("Historico");
    expect(html).toContain("Lower A");
    expect(html).toContain("/history/session_1");
    expect(fetch).toHaveBeenCalledWith(
      "http://localhost/api/workout-sessions?period=30d",
      {
        cache: "no-store",
        headers: expect.objectContaining({
          cookie: "next-auth.session-token=session_1",
        }),
      },
    );
  });
});
