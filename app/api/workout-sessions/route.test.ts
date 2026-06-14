import { beforeEach, describe, expect, it, vi } from "vitest";

const { workoutSessionsServiceMock } = vi.hoisted(() => ({
  workoutSessionsServiceMock: {
    listWorkoutSessions: vi.fn(),
    createWorkoutSession: vi.fn(),
  },
}));

vi.mock(
  "@/lib/workouts/workout-sessions.service",
  () => workoutSessionsServiceMock,
);

import { GET, POST } from "./route";

function jsonRequest(body: unknown) {
  return new Request("http://localhost/api/workout-sessions", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

describe("GET /api/workout-sessions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("parses query params and returns workout sessions", async () => {
    workoutSessionsServiceMock.listWorkoutSessions.mockResolvedValue({
      summary: {
        workoutsInPeriod: 1,
        validSetsInPeriod: 12,
        prsInPeriod: 2,
      },
      sessions: [],
    });

    const response = await GET(
      new Request(
        "http://localhost/api/workout-sessions?status=completed&period=30d",
      ),
    );

    expect(
      workoutSessionsServiceMock.listWorkoutSessions,
    ).toHaveBeenCalledWith({
      status: "completed",
      period: "30d",
    });
    expect(response.status).toBe(200);
  });

  it("uses the default period when omitted", async () => {
    workoutSessionsServiceMock.listWorkoutSessions.mockResolvedValue({
      summary: {
        workoutsInPeriod: 0,
        validSetsInPeriod: 0,
        prsInPeriod: 0,
      },
      sessions: [],
    });

    await GET(new Request("http://localhost/api/workout-sessions"));

    expect(
      workoutSessionsServiceMock.listWorkoutSessions,
    ).toHaveBeenCalledWith({
      status: undefined,
      period: "7d",
    });
  });
});

describe("POST /api/workout-sessions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("validates and creates a workout session", async () => {
    workoutSessionsServiceMock.createWorkoutSession.mockResolvedValue({
      session: {
        id: "session_1",
      },
    });

    const response = await POST(
      jsonRequest({
        templateId: " template_1 ",
      }),
    );

    expect(
      workoutSessionsServiceMock.createWorkoutSession,
    ).toHaveBeenCalledWith({
      templateId: "template_1",
    });
    expect(response.status).toBe(201);
  });

  it("returns validation errors without creating a session", async () => {
    const response = await POST(
      jsonRequest({
        templateId: " ",
      }),
    );

    expect(response.status).toBe(422);
    expect(
      workoutSessionsServiceMock.createWorkoutSession,
    ).not.toHaveBeenCalled();
  });
});
