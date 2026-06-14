import { beforeEach, describe, expect, it, vi } from "vitest";

const { workoutSessionsServiceMock } = vi.hoisted(() => ({
  workoutSessionsServiceMock: {
    addWorkoutSet: vi.fn(),
  },
}));

vi.mock(
  "@/lib/workouts/workout-sessions.service",
  () => workoutSessionsServiceMock,
);

import { POST } from "./route";

function context(
  sessionId = "session_1",
  sessionExerciseId = "session_exercise_1",
) {
  return {
    params: Promise.resolve({ sessionId, sessionExerciseId }),
  };
}

function jsonRequest(body: unknown) {
  return new Request(
    "http://localhost/api/workout-sessions/session_1/exercises/session_exercise_1/sets",
    {
      method: "POST",
      body: JSON.stringify(body),
    },
  );
}

describe("POST /api/workout-sessions/[sessionId]/exercises/[sessionExerciseId]/sets", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("validates and adds a workout set", async () => {
    workoutSessionsServiceMock.addWorkoutSet.mockResolvedValue({
      set: {
        id: "set_1",
      },
      sessionSummary: {
        totalSets: 1,
        validSetCount: 1,
        volumeKg: 800,
        prCount: 0,
      },
    });

    const response = await POST(
      jsonRequest({
        type: "top_set",
        loadKg: 100,
        reps: 8,
        completed: true,
      }),
      context(),
    );

    expect(workoutSessionsServiceMock.addWorkoutSet).toHaveBeenCalledWith(
      "session_1",
      "session_exercise_1",
      {
        type: "top_set",
        loadKg: 100,
        reps: 8,
        completed: true,
      },
    );
    expect(response.status).toBe(201);
  });

  it("returns validation errors without adding a set", async () => {
    const response = await POST(
      jsonRequest({
        type: "top_set",
        loadKg: -10,
        reps: 8,
      }),
      context(),
    );

    expect(response.status).toBe(422);
    expect(workoutSessionsServiceMock.addWorkoutSet).not.toHaveBeenCalled();
  });
});
