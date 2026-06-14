import { beforeEach, describe, expect, it, vi } from "vitest";

const { workoutSessionsServiceMock } = vi.hoisted(() => ({
  workoutSessionsServiceMock: {
    getActiveWorkoutSession: vi.fn(),
  },
}));

vi.mock(
  "@/lib/workouts/workout-sessions.service",
  () => workoutSessionsServiceMock,
);

import { GET } from "./route";

describe("GET /api/workout-sessions/active", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns the active workout session", async () => {
    const responseBody = {
      session: null,
    };

    workoutSessionsServiceMock.getActiveWorkoutSession.mockResolvedValue(
      responseBody,
    );

    const response = await GET();

    expect(
      workoutSessionsServiceMock.getActiveWorkoutSession,
    ).toHaveBeenCalledOnce();
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual(responseBody);
  });
});
