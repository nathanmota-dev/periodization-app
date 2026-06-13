import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "@/lib/api/errors";

const { exercisesServiceMock } = vi.hoisted(() => ({
  exercisesServiceMock: {
    getExerciseLastPerformance: vi.fn(),
  },
}));

vi.mock("@/lib/exercises/exercises.service", () => exercisesServiceMock);

import { GET } from "./route";

function context(exerciseId = "exercise_1") {
  return {
    params: Promise.resolve({ exerciseId }),
  };
}

describe("GET /api/exercises/[exerciseId]/last-performance", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns the latest completed performance", async () => {
    const body = {
      exerciseId: "exercise_1",
      lastPerformance: {
        sessionId: "session_1",
        sessionDate: "2026-01-10T12:00:00.000Z",
        setType: "top_set",
        loadKg: 100,
        reps: 8,
        log: "Good session.",
      },
    };

    exercisesServiceMock.getExerciseLastPerformance.mockResolvedValue(body);

    const response = await GET(
      new Request("http://localhost/api/exercises/exercise_1/last-performance"),
      context(),
    );

    expect(
      exercisesServiceMock.getExerciseLastPerformance,
    ).toHaveBeenCalledWith("exercise_1");
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual(body);
  });

  it("serializes service errors", async () => {
    exercisesServiceMock.getExerciseLastPerformance.mockRejectedValue(
      new ApiError({
        code: "AUTH_REQUIRED",
        message: "Authentication required.",
        status: 401,
      }),
    );

    const response = await GET(
      new Request("http://localhost/api/exercises/exercise_1/last-performance"),
      context(),
    );

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "AUTH_REQUIRED",
      },
    });
  });
});
