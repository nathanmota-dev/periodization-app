import { beforeEach, describe, expect, it, vi } from "vitest";

const { workoutSessionsServiceMock } = vi.hoisted(() => ({
  workoutSessionsServiceMock: {
    updateWorkoutSet: vi.fn(),
    deleteWorkoutSet: vi.fn(),
  },
}));

vi.mock(
  "@/lib/workouts/workout-sessions.service",
  () => workoutSessionsServiceMock,
);

import { DELETE, PATCH } from "./route";

function context(setId = "set_1") {
  return {
    params: Promise.resolve({ setId }),
  };
}

function jsonRequest(body: unknown) {
  return new Request("http://localhost/api/workout-sets/set_1", {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

describe("PATCH /api/workout-sets/[setId]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("validates and updates the workout set", async () => {
    workoutSessionsServiceMock.updateWorkoutSet.mockResolvedValue({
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

    const response = await PATCH(
      jsonRequest({
        loadKg: 102.5,
        reps: 7,
        completed: true,
      }),
      context(),
    );

    expect(workoutSessionsServiceMock.updateWorkoutSet).toHaveBeenCalledWith(
      "set_1",
      {
        loadKg: 102.5,
        reps: 7,
        completed: true,
      },
    );
    expect(response.status).toBe(200);
  });

  it("returns validation errors without updating the set", async () => {
    const response = await PATCH(
      jsonRequest({
        reps: -1,
      }),
      context(),
    );

    expect(response.status).toBe(422);
    expect(
      workoutSessionsServiceMock.updateWorkoutSet,
    ).not.toHaveBeenCalled();
  });
});

describe("DELETE /api/workout-sets/[setId]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("deletes the workout set", async () => {
    workoutSessionsServiceMock.deleteWorkoutSet.mockResolvedValue({
      success: true,
      sessionSummary: {
        totalSets: 0,
        validSetCount: 0,
        volumeKg: 0,
        prCount: 0,
      },
    });

    const response = await DELETE(
      new Request("http://localhost/api/workout-sets/set_1", {
        method: "DELETE",
      }),
      context(),
    );

    expect(workoutSessionsServiceMock.deleteWorkoutSet).toHaveBeenCalledWith(
      "set_1",
    );
    expect(response.status).toBe(200);
  });
});
