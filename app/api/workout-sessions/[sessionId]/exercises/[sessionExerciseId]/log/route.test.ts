import { beforeEach, describe, expect, it, vi } from "vitest";

const { workoutSessionsServiceMock } = vi.hoisted(() => ({
  workoutSessionsServiceMock: {
    updateSessionExerciseLog: vi.fn(),
  },
}));

vi.mock(
  "@/lib/workouts/workout-sessions.service",
  () => workoutSessionsServiceMock,
);

import { PATCH } from "./route";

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
    "http://localhost/api/workout-sessions/session_1/exercises/session_exercise_1/log",
    {
      method: "PATCH",
      body: JSON.stringify(body),
    },
  );
}

describe("PATCH /api/workout-sessions/[sessionId]/exercises/[sessionExerciseId]/log", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("validates and updates the session exercise log", async () => {
    workoutSessionsServiceMock.updateSessionExerciseLog.mockResolvedValue({
      sessionExercise: {
        id: "session_exercise_1",
      },
    });

    const response = await PATCH(
      jsonRequest({
        log: "  Keep the same load  ",
      }),
      context(),
    );

    expect(
      workoutSessionsServiceMock.updateSessionExerciseLog,
    ).toHaveBeenCalledWith("session_1", "session_exercise_1", {
      log: "Keep the same load",
    });
    expect(response.status).toBe(200);
  });
});
