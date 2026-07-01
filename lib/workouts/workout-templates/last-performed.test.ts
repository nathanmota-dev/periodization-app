import { describe, expect, it } from "vitest";

import type { WorkoutSessionRow } from "@/lib/db/schema";

import {
  buildLastPerformedSessionByTemplateId,
  daysSince,
  workoutSessionPerformedAt,
} from "./last-performed";

function makeSession(
  overrides: Partial<WorkoutSessionRow> = {},
): WorkoutSessionRow {
  return {
    id: "session_1",
    userId: "user_1",
    templateId: "template_1",
    templateName: "Push",
    focus: "Chest",
    status: "completed",
    startedAt: new Date("2026-01-10T12:00:00.000Z"),
    finishedAt: new Date("2026-01-10T13:00:00.000Z"),
    durationSeconds: 3600,
    currentExerciseOrder: 0,
    createdAt: new Date("2026-01-10T12:00:00.000Z"),
    updatedAt: new Date("2026-01-10T13:00:00.000Z"),
    ...overrides,
  };
}

describe("last performed workout helpers", () => {
  it("uses finishedAt for completed sessions", () => {
    const session = makeSession({
      startedAt: new Date("2026-01-10T12:00:00.000Z"),
      finishedAt: new Date("2026-01-10T14:00:00.000Z"),
    });

    expect(workoutSessionPerformedAt(session).toISOString()).toBe(
      "2026-01-10T14:00:00.000Z",
    );
  });

  it("uses startedAt for in-progress sessions", () => {
    const session = makeSession({
      status: "in_progress",
      startedAt: new Date("2026-01-11T12:00:00.000Z"),
      finishedAt: null,
    });

    expect(workoutSessionPerformedAt(session).toISOString()).toBe(
      "2026-01-11T12:00:00.000Z",
    );
  });

  it("counts only non-cancelled sessions with at least one set", () => {
    const olderSession = makeSession({
      id: "session_old",
      templateId: "template_1",
      finishedAt: new Date("2026-01-10T13:00:00.000Z"),
    });
    const newerSessionWithoutSets = makeSession({
      id: "session_without_sets",
      templateId: "template_1",
      finishedAt: new Date("2026-01-12T13:00:00.000Z"),
    });
    const cancelledSession = makeSession({
      id: "session_cancelled",
      templateId: "template_2",
      status: "cancelled",
      finishedAt: new Date("2026-01-13T13:00:00.000Z"),
    });
    const sessions = [
      olderSession,
      newerSessionWithoutSets,
      cancelledSession,
    ];

    const result = buildLastPerformedSessionByTemplateId(
      sessions,
      new Set(["session_old", "session_cancelled"]),
    );

    expect(result.get("template_1")?.id).toBe("session_old");
    expect(result.has("template_2")).toBe(false);
  });

  it("ignores updatedAt when calculating days since last performed", () => {
    const session = makeSession({
      startedAt: new Date("2026-01-10T12:00:00.000Z"),
      finishedAt: new Date("2026-01-10T13:00:00.000Z"),
      updatedAt: new Date("2026-01-20T13:00:00.000Z"),
    });
    const performedAt = workoutSessionPerformedAt(session);

    expect(
      daysSince(performedAt, new Date("2026-01-15T09:00:00.000Z")),
    ).toBe(5);
  });
});
