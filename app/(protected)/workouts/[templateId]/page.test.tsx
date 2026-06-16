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
    notFound: vi.fn(() => {
      throw new Error("notFound");
    }),
    useRouter: vi.fn(() => ({
      push: vi.fn(),
      refresh: vi.fn(),
    })),
  },
}));

vi.mock("next/headers", () => headersMock);
vi.mock("next/navigation", () => navigationMock);

import WorkoutTemplateDetailPage from "./page";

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

describe("Workout template detail page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("fetch", vi.fn());
    mockRequestHeaders();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders the real template detail from the API", async () => {
    mockFetchResponse({
      template: {
        id: "template_1",
        slug: "lower-a",
        name: "Lower A",
        focus: "Quadriceps",
        estimatedDurationMinutes: 65,
        exerciseCount: 2,
        lastValidSetCount: 18,
        lastVolumeKg: 10150,
        exercises: [
          {
            id: "template_exercise_1",
            exerciseId: "exercise_1",
            exerciseName: "Hack Squat",
            order: 0,
            plannedSets: 3,
            targetRepRange: {
              min: 6,
              max: 10,
            },
            restSeconds: 120,
            note: "Top set",
          },
        ],
      },
      lastSession: {
        sessionId: "session_1",
        completedAt: "2026-06-12T18:00:00.000Z",
        dateLabel: "Qui, 12 Jun",
        validSetCount: 18,
        prCount: 2,
        volumeKg: 10150,
      },
    });

    const result = await WorkoutTemplateDetailPage({
      params: Promise.resolve({ templateId: "template_1" }),
    });
    const html = renderToStaticMarkup(result);

    expect(html).toContain("Lower A");
    expect(html).toContain("Hack Squat");
    expect(html).toContain("/history/session_1");
    expect(html).toContain("/workouts/template_1/edit");
  });
});
