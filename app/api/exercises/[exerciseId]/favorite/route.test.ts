import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "@/lib/api/errors";

const { exercisesServiceMock } = vi.hoisted(() => ({
  exercisesServiceMock: {
    setExerciseFavorite: vi.fn(),
  },
}));

vi.mock("@/lib/exercises/exercises.service", () => exercisesServiceMock);

import { PUT } from "./route";

function context(exerciseId = "exercise_1") {
  return {
    params: Promise.resolve({ exerciseId }),
  };
}

function jsonRequest(body: unknown) {
  return new Request("http://localhost/api/exercises/exercise_1/favorite", {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

describe("PUT /api/exercises/[exerciseId]/favorite", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("validates and updates exercise favorites", async () => {
    const exercise = {
      id: "exercise_1",
      name: "Bench Press",
      muscleGroup: "Chest",
      equipment: "Barbell",
      source: "global",
      isFavorite: true,
    };

    exercisesServiceMock.setExerciseFavorite.mockResolvedValue({
      exercise,
    });

    const response = await PUT(jsonRequest({ favorite: true }), context());

    expect(exercisesServiceMock.setExerciseFavorite).toHaveBeenCalledWith(
      "exercise_1",
      {
        favorite: true,
      },
    );
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ exercise });
  });

  it("returns validation errors without updating favorites", async () => {
    const response = await PUT(
      jsonRequest({ favorite: "true" }),
      context(),
    );

    expect(response.status).toBe(422);
    expect(exercisesServiceMock.setExerciseFavorite).not.toHaveBeenCalled();
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "REQUEST_VALIDATION_FAILED",
      },
    });
  });

  it("serializes service errors", async () => {
    exercisesServiceMock.setExerciseFavorite.mockRejectedValue(
      new ApiError({
        code: "EXERCISE_NOT_FOUND",
        message: "Not found.",
        status: 404,
      }),
    );

    const response = await PUT(jsonRequest({ favorite: false }), context());

    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "EXERCISE_NOT_FOUND",
      },
    });
  });
});
