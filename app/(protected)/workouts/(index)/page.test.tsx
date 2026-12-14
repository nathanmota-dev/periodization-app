import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { navigationMock, templatesServiceMock } = vi.hoisted(() => ({
  navigationMock: {
    redirect: vi.fn((path: string) => {
      throw new Error(`redirect:${path}`);
    }),
    useRouter: vi.fn(() => ({
      push: vi.fn(),
      refresh: vi.fn(),
    })),
  },
  templatesServiceMock: {
    listWorkoutTemplates: vi.fn(),
  },
}));

vi.mock("next/navigation", () => navigationMock);
vi.mock("@/lib/workouts/workout-templates.service", () => templatesServiceMock);

import { unauthorizedError } from "@/lib/api/errors";

import Workouts from "./page";

const workoutTemplatesPayload = {
  activeSession: {
    sessionId: "session_1",
    templateName: "Lower A",
    completedExerciseCount: 3,
    totalExerciseCount: 6,
  },
  templates: [
    {
      id: "template_1",
      slug: "lower-a",
      name: "Lower A",
      focus: "Foco em Quadríceps",
      exerciseCount: 6,
      estimatedDurationMinutes: 65,
      lastValidSetCount: 18,
    },
    {
      id: "template_2",
      slug: "upper-a",
      name: "Upper A",
      focus: "Peito & Costas",
      exerciseCount: 7,
      estimatedDurationMinutes: 70,
    },
  ],
};

describe("Workouts page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("loads workout templates from the service", async () => {
    templatesServiceMock.listWorkoutTemplates.mockResolvedValue(
      workoutTemplatesPayload,
    );

    const result = await Workouts();
    const html = renderToStaticMarkup(result);

    expect(html).toContain("Lower A");
    expect(html).toContain("3 de 6 exercícios iniciados");
    expect(html).toContain("18 séries");
    expect(html).toContain("Sem histórico");
    expect(html).toContain("/workouts/template_1");
    expect(navigationMock.redirect).not.toHaveBeenCalled();
  });

  it("renders an empty state when there are no templates", async () => {
    templatesServiceMock.listWorkoutTemplates.mockResolvedValue({
      activeSession: null,
      templates: [],
    });

    const result = await Workouts();
    const html = renderToStaticMarkup(result);

    expect(html).toContain("Nenhum treino criado");
    expect(html).not.toContain("Em progresso");
  });

  it("redirects when the user is not authenticated", async () => {
    templatesServiceMock.listWorkoutTemplates.mockRejectedValue(
      unauthorizedError(),
    );

    await expect(Workouts()).rejects.toThrow("redirect:/");

    expect(navigationMock.redirect).toHaveBeenCalledWith("/");
  });
});
