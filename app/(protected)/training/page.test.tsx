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

describe("Training page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("fetch", vi.fn());
    mockRequestHeaders();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("offers to create a workout when there is nothing to start", async () => {
    mockApi({
      "/api/workout-sessions/active": { session: null },
      "/api/workout-templates": { activeSession: null, templates: [] },
    });

    const result = await Training();
    const html = renderToStaticMarkup(result);

    expect(html).toContain("Você ainda não tem um treino");
    expect(html).toContain("/workouts/new");
  });

  it("lists the workouts waiting longest first when there is no session", async () => {
    const template = {
      slug: "x",
      focus: "Geral",
      exerciseCount: 5,
      estimatedDurationMinutes: 60,
    };

    mockApi({
      "/api/workout-sessions/active": { session: null },
      "/api/workout-templates": {
        activeSession: null,
        templates: [
          {
            ...template,
            id: "recent",
            name: "Push",
            lastPerformedAt: "2026-06-15T17:00:00.000Z",
          },
          {
            ...template,
            id: "older",
            name: "Pull",
            lastPerformedAt: "2026-06-10T17:00:00.000Z",
          },
        ],
      },
    });

    const html = renderToStaticMarkup(await Training());

    expect(html.indexOf("/workouts/older")).toBeGreaterThan(-1);
    expect(html.indexOf("/workouts/older")).toBeLessThan(
      html.indexOf("/workouts/recent"),
    );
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
    expect(html).toContain("Log do exercício");
    expect(html).toContain("Subir quando fechar limpo.");
    expect(html).toContain("Finalizar treino");
  });
});
