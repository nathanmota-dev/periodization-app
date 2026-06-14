import { beforeEach, describe, expect, it, vi } from "vitest";

const { workoutSessionsServiceMock } = vi.hoisted(() => ({
  workoutSessionsServiceMock: {
    repeatPreviousWorkoutSet: vi.fn(),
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

describe("POST /api/workout-sessions/[sessionId]/exercises/[sessionExerciseId]/sets/repeat-previous", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("repeats the previous workout set", async () => {
    workoutSessionsServiceMock.repeatPreviousWorkoutSet.mockResolvedValue({
      set: {
        id: "set_2",
      },
    });

    const response = await POST(
      new Request(
        "http://localhost/api/workout-sessions/session_1/exercises/session_exercise_1/sets/repeat-previous",
        {
          method: "POST",
        },
      ),
      context(),
    );

    expect(
      workoutSessionsServiceMock.repeatPreviousWorkoutSet,
    ).toHaveBeenCalledWith("session_1", "session_exercise_1");
    expect(response.status).toBe(201);
  });
});
