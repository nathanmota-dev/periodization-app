import { beforeEach, describe, expect, it, vi } from "vitest";

const { workoutSessionsServiceMock } = vi.hoisted(() => ({
  workoutSessionsServiceMock: {
    finishWorkoutSession: vi.fn(),
  },
}));

vi.mock(
  "@/lib/workouts/workout-sessions.service",
  () => workoutSessionsServiceMock,
);

import { POST } from "./route";

function context(sessionId = "session_1") {
  return {
    params: Promise.resolve({ sessionId }),
  };
}

describe("POST /api/workout-sessions/[sessionId]/finish", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("finishes the workout session", async () => {
    workoutSessionsServiceMock.finishWorkoutSession.mockResolvedValue({
      session: {
        id: "session_1",
      },
      summaryByExercise: [],
      prs: [],
    });

    const response = await POST(
      new Request("http://localhost/api/workout-sessions/session_1/finish", {
        method: "POST",
      }),
      context(),
    );

    expect(
      workoutSessionsServiceMock.finishWorkoutSession,
    ).toHaveBeenCalledWith("session_1");
    expect(response.status).toBe(200);
  });
});
