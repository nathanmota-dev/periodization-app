import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "@/lib/api/errors";

const { exercisesServiceMock } = vi.hoisted(() => ({
  exercisesServiceMock: {
    getExerciseProgress: vi.fn(),
  },
}));

vi.mock("@/lib/exercises/exercises.service", () => exercisesServiceMock);

import { GET } from "./route";

function context(exerciseId = "exercise_1") {
  return {
    params: Promise.resolve({ exerciseId }),
  };
}

describe("GET /api/exercises/[exerciseId]/progress", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("parses metric and returns progress", async () => {
    const body = {
      exercise: {
        id: "exercise_1",
        name: "Bench Press",
        muscleGroup: "Chest",
        equipment: "Barbell",
        source: "global",
        isFavorite: true,
      },
      metrics: {
        bestLoadKg: 100,
        estimatedOneRmKg: 126.67,
        lastVolumeKg: 2400,
      },
      chart: [],
      history: [],
    };

    exercisesServiceMock.getExerciseProgress.mockResolvedValue(body);

    const response = await GET(
      new Request(
        "http://localhost/api/exercises/exercise_1/progress?metric=volume",
      ),
      context(),
    );

    expect(exercisesServiceMock.getExerciseProgress).toHaveBeenCalledWith(
      "exercise_1",
      {
        metric: "volume",
      },
    );
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual(body);
  });

  it("returns validation errors for invalid metrics", async () => {
    const response = await GET(
      new Request(
        "http://localhost/api/exercises/exercise_1/progress?metric=speed",
      ),
      context(),
    );

    expect(response.status).toBe(422);
    expect(exercisesServiceMock.getExerciseProgress).not.toHaveBeenCalled();
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "REQUEST_VALIDATION_FAILED",
      },
    });
  });

  it("serializes service errors", async () => {
    exercisesServiceMock.getExerciseProgress.mockRejectedValue(
      new ApiError({
        code: "EXERCISE_NOT_FOUND",
        message: "Not found.",
        status: 404,
      }),
    );

    const response = await GET(
      new Request("http://localhost/api/exercises/exercise_1/progress"),
      context(),
    );

    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "EXERCISE_NOT_FOUND",
      },
    });
  });
});
