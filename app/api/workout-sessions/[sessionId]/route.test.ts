import { beforeEach, describe, expect, it, vi } from "vitest";

const { workoutSessionsServiceMock } = vi.hoisted(() => ({
  workoutSessionsServiceMock: {
    getWorkoutSession: vi.fn(),
    updateWorkoutSession: vi.fn(),
  },
}));

vi.mock(
  "@/lib/workouts/workout-sessions.service",
  () => workoutSessionsServiceMock,
);

import { GET, PATCH } from "./route";

function context(sessionId = "session_1") {
  return {
    params: Promise.resolve({ sessionId }),
  };
}

function jsonRequest(body: unknown) {
  return new Request("http://localhost/api/workout-sessions/session_1", {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

describe("GET /api/workout-sessions/[sessionId]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns workout session detail", async () => {
    const responseBody = {
      session: {
        id: "session_1",
      },
    };

    workoutSessionsServiceMock.getWorkoutSession.mockResolvedValue(
      responseBody,
    );

    const response = await GET(
      new Request("http://localhost/api/workout-sessions/session_1"),
      context(),
    );

    expect(workoutSessionsServiceMock.getWorkoutSession).toHaveBeenCalledWith(
      "session_1",
    );
    expect(response.status).toBe(200);
  });
});

describe("PATCH /api/workout-sessions/[sessionId]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("validates and updates the workout session", async () => {
    workoutSessionsServiceMock.updateWorkoutSession.mockResolvedValue({
      session: {
        id: "session_1",
      },
    });

    const response = await PATCH(
      jsonRequest({
        currentExerciseOrder: 3,
      }),
      context(),
    );

    expect(
      workoutSessionsServiceMock.updateWorkoutSession,
    ).toHaveBeenCalledWith("session_1", {
      currentExerciseOrder: 3,
    });
    expect(response.status).toBe(200);
  });

  it("returns validation errors without updating", async () => {
    const response = await PATCH(
      jsonRequest({
        currentExerciseOrder: -1,
      }),
      context(),
    );

    expect(response.status).toBe(422);
    expect(
      workoutSessionsServiceMock.updateWorkoutSession,
    ).not.toHaveBeenCalled();
  });
});
