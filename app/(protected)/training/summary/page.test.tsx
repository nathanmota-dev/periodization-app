import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { navigationMock, sessionsServiceMock } = vi.hoisted(() => ({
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
  sessionsServiceMock: {
    getWorkoutSession: vi.fn(),
  },
}));

vi.mock("next/navigation", () => navigationMock);
vi.mock("@/lib/workouts/workout-sessions.service", () => sessionsServiceMock);

import TrainingSummary from "./page";

describe("Training summary page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("redirects to history when the sessionId is missing", async () => {
    await expect(
      TrainingSummary({
        searchParams: Promise.resolve({}),
      }),
    ).rejects.toThrow("redirect:/history");
  });

  it("renders a completed session summary", async () => {
    sessionsServiceMock.getWorkoutSession.mockResolvedValue({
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
