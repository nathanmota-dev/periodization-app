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

import TrainingSummary from "./page";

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

describe("Training summary page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("fetch", vi.fn());
    mockRequestHeaders();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("redirects to history when the sessionId is missing", async () => {
    await expect(
      TrainingSummary({
        searchParams: Promise.resolve({}),
      }),
    ).rejects.toThrow("redirect:/history");
  });

  it("renders a completed session summary", async () => {
    mockFetchResponse({
      session: {
        id: "session_1",
        templateId: "template_1",
        templateName: "Lower A",
        focus: "Quadriceps",
        status: "completed",
        startedAt: "2026-06-15T17:00:00.000Z",
        finishedAt: "2026-06-15T18:08:00.000Z",
        durationSeconds: 4080,
        currentExerciseOrder: 0,
        summary: {
          totalSets: 5,
          validSetCount: 3,
          volumeKg: 1800,
          prCount: 1,
        },
        exercises: [
          {
            id: "session_exercise_1",
            exerciseId: "exercise_1",
            exerciseName: "Mesa Flexora",
            muscleGroup: "Posterior",
            equipment: "Machine",
            order: 0,
            sets: [
              {
                id: "set_1",
                order: 0,
                type: "top_set",
                loadKg: 80,
                reps: 6,
                completed: true,
                countsForVolume: true,
              },
            ],
          },
        ],
      },
    });

    const result = await TrainingSummary({
      searchParams: Promise.resolve({ sessionId: "session_1" }),
    });
    const html = renderToStaticMarkup(result);

    expect(html).toContain("Treino finalizado");
    expect(html).toContain("Lower A");
    expect(html).toContain("/history/session_1");
  });
});
