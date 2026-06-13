import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "@/lib/api/errors";

const { exercisesServiceMock } = vi.hoisted(() => ({
  exercisesServiceMock: {
    getExercise: vi.fn(),
  },
}));

vi.mock("@/lib/exercises/exercises.service", () => exercisesServiceMock);

import { GET } from "./route";

function context(exerciseId = "exercise_1") {
  return {
    params: Promise.resolve({ exerciseId }),
  };
}

describe("GET /api/exercises/[exerciseId]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns the requested exercise", async () => {
    const exercise = {
      id: "exercise_1",
      name: "Bench Press",
      muscleGroup: "Chest",
      equipment: "Barbell",
      source: "global",
      isFavorite: true,
    };

    exercisesServiceMock.getExercise.mockResolvedValue({ exercise });

    const response = await GET(
      new Request("http://localhost/api/exercises/exercise_1"),
      context(),
    );

    expect(exercisesServiceMock.getExercise).toHaveBeenCalledWith("exercise_1");
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ exercise });
  });

  it("serializes not found errors", async () => {
    exercisesServiceMock.getExercise.mockRejectedValue(
      new ApiError({
        code: "EXERCISE_NOT_FOUND",
        message: "Not found.",
        status: 404,
      }),
    );

    const response = await GET(
      new Request("http://localhost/api/exercises/missing"),
      context("missing"),
    );

    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "EXERCISE_NOT_FOUND",
      },
    });
  });
});
