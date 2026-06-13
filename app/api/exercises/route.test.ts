import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "@/lib/api/errors";

const { exercisesServiceMock } = vi.hoisted(() => ({
  exercisesServiceMock: {
    listExercises: vi.fn(),
    createExercise: vi.fn(),
  },
}));

vi.mock("@/lib/exercises/exercises.service", () => exercisesServiceMock);

import { GET, POST } from "./route";

function jsonRequest(body: unknown) {
  return new Request("http://localhost/api/exercises", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

describe("GET /api/exercises", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("parses filters and returns exercises", async () => {
    exercisesServiceMock.listExercises.mockResolvedValue({
      exercises: [],
      filters: {
        muscleGroups: ["Chest"],
        equipment: ["Barbell"],
        movementPatterns: ["horizontal_push"],
      },
    });

    const response = await GET(
      new Request(
        "http://localhost/api/exercises?q=bench&muscleGroup=Chest&equipment=Barbell&movementPattern=horizontal_push&favorite=true",
      ),
    );

    expect(exercisesServiceMock.listExercises).toHaveBeenCalledWith({
      q: "bench",
      muscleGroup: "Chest",
      equipment: "Barbell",
      movementPattern: "horizontal_push",
      favorite: true,
    });
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      exercises: [],
      filters: {
        muscleGroups: ["Chest"],
        equipment: ["Barbell"],
        movementPatterns: ["horizontal_push"],
      },
    });
  });

  it("returns validation errors for invalid favorite filters", async () => {
    const response = await GET(
      new Request("http://localhost/api/exercises?favorite=maybe"),
    );

    expect(response.status).toBe(422);
    expect(exercisesServiceMock.listExercises).not.toHaveBeenCalled();
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "REQUEST_VALIDATION_FAILED",
      },
    });
  });

  it("serializes service errors", async () => {
    exercisesServiceMock.listExercises.mockRejectedValue(
      new ApiError({
        code: "AUTH_REQUIRED",
        message: "Authentication required.",
        status: 401,
      }),
    );

    const response = await GET(
      new Request("http://localhost/api/exercises"),
    );

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "AUTH_REQUIRED",
      },
    });
  });
});

describe("POST /api/exercises", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("validates and creates a custom exercise", async () => {
    const exercise = {
      id: "exercise_1",
      name: "Bench Press",
      muscleGroup: "Chest",
      equipment: "Barbell",
      movementPattern: "horizontal_push",
      source: "custom",
      isFavorite: false,
    };

    exercisesServiceMock.createExercise.mockResolvedValue({
      exercise,
    });

    const response = await POST(
      jsonRequest({
        name: " Bench Press ",
        muscleGroup: " Chest ",
        equipment: " Barbell ",
        movementPattern: " horizontal_push ",
      }),
    );

    expect(exercisesServiceMock.createExercise).toHaveBeenCalledWith({
      name: "Bench Press",
      muscleGroup: "Chest",
      equipment: "Barbell",
      movementPattern: "horizontal_push",
    });
    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toEqual({ exercise });
  });

  it("returns validation errors without creating an exercise", async () => {
    const response = await POST(
      jsonRequest({
        name: "",
        muscleGroup: "Chest",
        equipment: "Barbell",
      }),
    );

    expect(response.status).toBe(422);
    expect(exercisesServiceMock.createExercise).not.toHaveBeenCalled();
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "REQUEST_VALIDATION_FAILED",
      },
    });
  });

  it("returns invalid JSON errors", async () => {
    const response = await POST(
      new Request("http://localhost/api/exercises", {
        method: "POST",
        body: "{invalid-json",
      }),
    );

    expect(response.status).toBe(400);
    expect(exercisesServiceMock.createExercise).not.toHaveBeenCalled();
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "INVALID_JSON_BODY",
      },
    });
  });
});
