import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { navigationMock, templatesServiceMock } = vi.hoisted(() => ({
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
  templatesServiceMock: {
    getWorkoutTemplate: vi.fn(),
  },
}));

vi.mock("next/navigation", () => navigationMock);
vi.mock("@/lib/workouts/workout-templates.service", () => templatesServiceMock);

import { ApiError } from "@/lib/api/errors";

import WorkoutTemplateDetailPage from "./page";

describe("Workout template detail page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the real template detail from the service", async () => {
    templatesServiceMock.getWorkoutTemplate.mockResolvedValue({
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

  it("shows the not-found page when the template does not exist", async () => {
    templatesServiceMock.getWorkoutTemplate.mockRejectedValue(
      new ApiError({ code: "NOT_FOUND", message: "Not found.", status: 404 }),
    );

    await expect(
      WorkoutTemplateDetailPage({ params: Promise.resolve({ templateId: "missing" }) }),
    ).rejects.toThrow("notFound");
  });
});
