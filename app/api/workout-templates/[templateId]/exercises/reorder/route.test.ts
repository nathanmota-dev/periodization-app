import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "@/lib/api/errors";

const { workoutTemplatesServiceMock } = vi.hoisted(() => ({
  workoutTemplatesServiceMock: {
    reorderTemplateExercises: vi.fn(),
  },
}));

vi.mock(
  "@/lib/workouts/workout-templates.service",
  () => workoutTemplatesServiceMock,
);

import { PATCH } from "./route";

function context(templateId = "template_1") {
  return {
    params: Promise.resolve({ templateId }),
  };
}

function jsonRequest(body: unknown) {
  return new Request(
    "http://localhost/api/workout-templates/template_1/exercises/reorder",
    {
      method: "PATCH",
      body: JSON.stringify(body),
    },
  );
}

describe("PATCH /api/workout-templates/[templateId]/exercises/reorder", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("validates and reorders template exercises", async () => {
    const template = {
      id: "template_1",
      slug: "lower-a",
      name: "Lower A",
      focus: "Quads",
      estimatedDurationMinutes: 70,
      exerciseCount: 2,
      exercises: [],
    };

    workoutTemplatesServiceMock.reorderTemplateExercises.mockResolvedValue({
      template,
    });

    const response = await PATCH(
      jsonRequest({
        templateExerciseIds: ["template_exercise_2", "template_exercise_1"],
      }),
      context(),
    );

    expect(workoutTemplatesServiceMock.reorderTemplateExercises).toHaveBeenCalledWith(
      "template_1",
      {
        templateExerciseIds: [
          "template_exercise_2",
          "template_exercise_1",
        ],
      },
    );
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ template });
  });

  it("returns validation errors for duplicate ids", async () => {
    const response = await PATCH(
      jsonRequest({
        templateExerciseIds: ["template_exercise_1", "template_exercise_1"],
      }),
      context(),
    );

    expect(response.status).toBe(422);
    expect(
      workoutTemplatesServiceMock.reorderTemplateExercises,
    ).not.toHaveBeenCalled();
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "REQUEST_VALIDATION_FAILED",
      },
    });
  });

  it("serializes reorder errors", async () => {
    workoutTemplatesServiceMock.reorderTemplateExercises.mockRejectedValue(
      new ApiError({
        code: "INVALID_TEMPLATE_EXERCISES",
        message: "Invalid reorder.",
        status: 422,
      }),
    );

    const response = await PATCH(
      jsonRequest({
        templateExerciseIds: ["template_exercise_1"],
      }),
      context(),
    );

    expect(response.status).toBe(422);
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "INVALID_TEMPLATE_EXERCISES",
      },
    });
  });
});
