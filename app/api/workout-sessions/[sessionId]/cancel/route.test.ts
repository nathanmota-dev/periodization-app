import { beforeEach, describe, expect, it, vi } from "vitest";

const { workoutSessionsServiceMock } = vi.hoisted(() => ({
  workoutSessionsServiceMock: {
    cancelWorkoutSession: vi.fn(),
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

describe("POST /api/workout-sessions/[sessionId]/cancel", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("cancels the workout session", async () => {
    workoutSessionsServiceMock.cancelWorkoutSession.mockResolvedValue({
      success: true,
    });

    const response = await POST(
      new Request("http://localhost/api/workout-sessions/session_1/cancel", {
        method: "POST",
      }),
      context(),
    );

    expect(
      workoutSessionsServiceMock.cancelWorkoutSession,
    ).toHaveBeenCalledWith("session_1");
    expect(response.status).toBe(200);
  });
});
