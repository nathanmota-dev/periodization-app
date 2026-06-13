import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "@/lib/api/errors";

const { workoutTemplatesServiceMock } = vi.hoisted(() => ({
  workoutTemplatesServiceMock: {
    getWorkoutTemplate: vi.fn(),
    updateWorkoutTemplate: vi.fn(),
    deleteWorkoutTemplate: vi.fn(),
  },
}));

vi.mock(
  "@/lib/workouts/workout-templates.service",
  () => workoutTemplatesServiceMock,
);

import { DELETE, GET, PATCH } from "./route";

function context(templateId = "template_1") {
  return {
    params: Promise.resolve({ templateId }),
  };
}

function jsonRequest(body: unknown) {
  return new Request("http://localhost/api/workout-templates/template_1", {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

describe("GET /api/workout-templates/[templateId]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns workout template detail", async () => {
    const responseBody = {
      template: {
        id: "template_1",
        slug: "lower-a",
        name: "Lower A",
        focus: "Quads",
        estimatedDurationMinutes: 70,
        exerciseCount: 0,
        exercises: [],
      },
      lastSession: null,
    };

    workoutTemplatesServiceMock.getWorkoutTemplate.mockResolvedValue(
      responseBody,
    );

    const response = await GET(
      new Request("http://localhost/api/workout-templates/template_1"),
      context(),
    );

    expect(workoutTemplatesServiceMock.getWorkoutTemplate).toHaveBeenCalledWith(
      "template_1",
    );
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual(responseBody);
  });

  it("serializes detail errors", async () => {
    workoutTemplatesServiceMock.getWorkoutTemplate.mockRejectedValue(
      new ApiError({
        code: "WORKOUT_TEMPLATE_NOT_FOUND",
        message: "Not found.",
        status: 404,
      }),
    );

    const response = await GET(
      new Request("http://localhost/api/workout-templates/missing"),
      context("missing"),
    );

    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "WORKOUT_TEMPLATE_NOT_FOUND",
      },
    });
  });
});

describe("PATCH /api/workout-templates/[templateId]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("validates and updates a workout template", async () => {
    const template = {
      id: "template_1",
      slug: "lower-a",
      name: "Lower A",
      focus: "Quads",
      estimatedDurationMinutes: 75,
      exerciseCount: 1,
      exercises: [],
    };

    workoutTemplatesServiceMock.updateWorkoutTemplate.mockResolvedValue({
      template,
    });

    const response = await PATCH(
      jsonRequest({
        name: " Lower A ",
        estimatedDurationMinutes: 75,
        exercises: [
          {
            id: "template_exercise_1",
            exerciseId: "exercise_1",
            order: 0,
            plannedSets: 3,
            targetRepRange: {
              min: 8,
              max: 12,
            },
            restSeconds: 90,
            note: " Drop set final ",
          },
        ],
      }),
      context(),
    );

    expect(workoutTemplatesServiceMock.updateWorkoutTemplate).toHaveBeenCalledWith(
      "template_1",
      {
        name: "Lower A",
        estimatedDurationMinutes: 75,
        exercises: [
          {
            id: "template_exercise_1",
            exerciseId: "exercise_1",
            order: 0,
            plannedSets: 3,
            targetRepRange: {
              min: 8,
              max: 12,
            },
            restSeconds: 90,
            note: "Drop set final",
          },
        ],
      },
    );
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ template });
  });

  it("returns validation errors without updating", async () => {
    const response = await PATCH(
      jsonRequest({
        exercises: [
          {
            exerciseId: "exercise_1",
            order: 0,
            plannedSets: 3,
            targetRepRange: {
              min: 8,
              max: 12,
            },
            restSeconds: 90,
          },
          {
            exerciseId: "exercise_2",
            order: 0,
            plannedSets: 3,
            targetRepRange: {
              min: 8,
              max: 12,
            },
            restSeconds: 90,
          },
        ],
      }),
      context(),
    );

    expect(response.status).toBe(422);
    expect(
      workoutTemplatesServiceMock.updateWorkoutTemplate,
    ).not.toHaveBeenCalled();
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "REQUEST_VALIDATION_FAILED",
      },
    });
  });
});

describe("DELETE /api/workout-templates/[templateId]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("deletes a workout template", async () => {
    workoutTemplatesServiceMock.deleteWorkoutTemplate.mockResolvedValue({
      success: true,
    });

    const response = await DELETE(
      new Request("http://localhost/api/workout-templates/template_1", {
        method: "DELETE",
      }),
      context(),
    );

    expect(workoutTemplatesServiceMock.deleteWorkoutTemplate).toHaveBeenCalledWith(
      "template_1",
    );
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ success: true });
  });
});
