import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "@/lib/api/errors";

const { workoutTemplatesServiceMock } = vi.hoisted(() => ({
  workoutTemplatesServiceMock: {
    listWorkoutTemplates: vi.fn(),
    createWorkoutTemplate: vi.fn(),
  },
}));

vi.mock(
  "@/lib/workouts/workout-templates.service",
  () => workoutTemplatesServiceMock,
);

import { GET, POST } from "./route";

function jsonRequest(body: unknown) {
  return new Request("http://localhost/api/workout-templates", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

describe("GET /api/workout-templates", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns the authenticated user's workout templates", async () => {
    const responseBody = {
      activeSession: null,
      templates: [
        {
          id: "template_1",
          slug: "lower-a",
          name: "Lower A",
          focus: "Quads",
          exerciseCount: 2,
          estimatedDurationMinutes: 70,
          lastValidSetCount: 8,
        },
      ],
    };

    workoutTemplatesServiceMock.listWorkoutTemplates.mockResolvedValue(
      responseBody,
    );

    const response = await GET();

    expect(workoutTemplatesServiceMock.listWorkoutTemplates).toHaveBeenCalledOnce();
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual(responseBody);
  });

  it("serializes service errors", async () => {
    workoutTemplatesServiceMock.listWorkoutTemplates.mockRejectedValue(
      new ApiError({
        code: "AUTH_REQUIRED",
        message: "Authentication required.",
        status: 401,
      }),
    );

    const response = await GET();

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "AUTH_REQUIRED",
      },
    });
  });
});

describe("POST /api/workout-templates", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("validates and creates a workout template", async () => {
    const template = {
      id: "template_1",
      slug: "lower-a",
      name: "Lower A",
      focus: "Quads",
      estimatedDurationMinutes: 70,
      exerciseCount: 1,
      exercises: [],
    };

    workoutTemplatesServiceMock.createWorkoutTemplate.mockResolvedValue({
      template,
    });

    const response = await POST(
      jsonRequest({
        name: " Lower A ",
        focus: " Quads ",
        estimatedDurationMinutes: 70,
        exercises: [
          {
            exerciseId: "exercise_1",
            order: 0,
            plannedSets: 3,
            targetRepRange: {
              min: 6,
              max: 10,
            },
            restSeconds: 120,
            note: " Top set + back-off ",
          },
        ],
      }),
    );

    expect(workoutTemplatesServiceMock.createWorkoutTemplate).toHaveBeenCalledWith({
      name: "Lower A",
      focus: "Quads",
      estimatedDurationMinutes: 70,
      exercises: [
        {
          exerciseId: "exercise_1",
          order: 0,
          plannedSets: 3,
          targetRepRange: {
            min: 6,
            max: 10,
          },
          restSeconds: 120,
          note: "Top set + back-off",
        },
      ],
    });
    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toEqual({ template });
  });

  it("returns validation errors without creating a template", async () => {
    const response = await POST(
      jsonRequest({
        name: "Lower A",
        focus: "Quads",
        exercises: [
          {
            exerciseId: "exercise_1",
            order: 0,
            plannedSets: 3,
            targetRepRange: {
              min: 12,
              max: 8,
            },
            restSeconds: 120,
          },
        ],
      }),
    );

    expect(response.status).toBe(422);
    expect(
      workoutTemplatesServiceMock.createWorkoutTemplate,
    ).not.toHaveBeenCalled();
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "REQUEST_VALIDATION_FAILED",
      },
    });
  });

  it("returns invalid JSON errors", async () => {
    const response = await POST(
      new Request("http://localhost/api/workout-templates", {
        method: "POST",
        body: "{invalid-json",
      }),
    );

    expect(response.status).toBe(400);
    expect(
      workoutTemplatesServiceMock.createWorkoutTemplate,
    ).not.toHaveBeenCalled();
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "INVALID_JSON_BODY",
      },
    });
  });
});
