import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "@/lib/api/errors";

const { workoutTemplatesServiceMock } = vi.hoisted(() => ({
  workoutTemplatesServiceMock: {
    duplicateWorkoutTemplate: vi.fn(),
  },
}));

vi.mock(
  "@/lib/workouts/workout-templates.service",
  () => workoutTemplatesServiceMock,
);

import { POST } from "./route";

function context(templateId = "template_1") {
  return {
    params: Promise.resolve({ templateId }),
  };
}

function jsonRequest(body: unknown) {
  return new Request(
    "http://localhost/api/workout-templates/template_1/duplicate",
    {
      method: "POST",
      body: JSON.stringify(body),
    },
  );
}

describe("POST /api/workout-templates/[templateId]/duplicate", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("duplicates a workout template", async () => {
    const template = {
      id: "template_2",
      slug: "lower-b",
      name: "Lower B",
      focus: "Posterior",
      estimatedDurationMinutes: 70,
      exerciseCount: 0,
      exercises: [],
    };

    workoutTemplatesServiceMock.duplicateWorkoutTemplate.mockResolvedValue({
      template,
    });

    const response = await POST(
      jsonRequest({
        name: " Lower B ",
      }),
      context(),
    );

    expect(workoutTemplatesServiceMock.duplicateWorkoutTemplate).toHaveBeenCalledWith(
      "template_1",
      {
        name: "Lower B",
      },
    );
    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toEqual({ template });
  });

  it("allows the service to choose the duplicate name", async () => {
    workoutTemplatesServiceMock.duplicateWorkoutTemplate.mockResolvedValue({
      template: {
        id: "template_2",
        slug: "lower-a-copia",
        name: "Lower A (cópia)",
        focus: "Quads",
        estimatedDurationMinutes: 70,
        exerciseCount: 0,
        exercises: [],
      },
    });

    const response = await POST(jsonRequest({}), context());

    expect(workoutTemplatesServiceMock.duplicateWorkoutTemplate).toHaveBeenCalledWith(
      "template_1",
      {},
    );
    expect(response.status).toBe(201);
  });

  it("returns validation errors without duplicating", async () => {
    const response = await POST(
      jsonRequest({
        name: "",
      }),
      context(),
    );

    expect(response.status).toBe(422);
    expect(
      workoutTemplatesServiceMock.duplicateWorkoutTemplate,
    ).not.toHaveBeenCalled();
  });

  it("serializes duplicate errors", async () => {
    workoutTemplatesServiceMock.duplicateWorkoutTemplate.mockRejectedValue(
      new ApiError({
        code: "WORKOUT_TEMPLATE_NOT_FOUND",
        message: "Not found.",
        status: 404,
      }),
    );

    const response = await POST(jsonRequest({}), context());

    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "WORKOUT_TEMPLATE_NOT_FOUND",
      },
    });
  });
});
