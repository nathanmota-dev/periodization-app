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

import Training from "./page";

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

describe("Training page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("fetch", vi.fn());
    mockRequestHeaders();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders an empty state when there is no active session", async () => {
    mockFetchResponse({
      session: null,
    });

    const result = await Training();
    const html = renderToStaticMarkup(result);

    expect(html).toContain("Nenhuma sessao em progresso");
    expect(html).toContain("/workouts");
  });

  it("renders the active workout session", async () => {
    mockFetchResponse({
      session: {
        id: "session_1",
        templateId: "template_1",
        templateName: "Lower A",
        focus: "Quadriceps",
        status: "in_progress",
        startedAt: "2026-06-15T17:00:00.000Z",
        currentExerciseOrder: 1,
        summary: {
          totalSets: 3,
          validSetCount: 2,
          volumeKg: 1200,
          prCount: 0,
        },
        exercises: [
          {
            id: "session_exercise_1",
            exerciseId: "exercise_1",
            exerciseName: "Leg Press",
            muscleGroup: "Quadriceps",
            equipment: "Machine",
            order: 0,
            sets: [],
          },
          {
            id: "session_exercise_2",
            exerciseId: "exercise_2",
            exerciseName: "Mesa Flexora",
            muscleGroup: "Posterior",
            equipment: "Machine",
            order: 1,
            previousPerformance: {
              loadKg: 60,
              reps: 8,
              setType: "top_set",
              sessionDate: "2026-06-10T17:00:00.000Z",
              log: "Subir quando fechar limpo.",
            },
            sets: [
              {
                id: "set_1",
                order: 0,
                type: "feeder",
                loadKg: 50,
                reps: 10,
                completed: true,
                countsForVolume: false,
              },
            ],
          },
        ],
      },
    });

    const result = await Training();
    const html = renderToStaticMarkup(result);

    expect(html).toContain("Lower A");
    expect(html).toContain("Mesa Flexora");
    expect(html).toContain("Salvar log");
    expect(html).toContain("Finalizar treino");
  });
});
