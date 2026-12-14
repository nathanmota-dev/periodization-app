import { startOfDay } from "@/lib/dates";
import type { WorkoutSessionRow } from "@/lib/db/schema";

const DAY_MS = 24 * 60 * 60 * 1000;

export function workoutSessionPerformedAt(session: WorkoutSessionRow) {
  return session.status === "completed"
    ? session.finishedAt ?? session.startedAt
    : session.startedAt;
}

export function daysSince(date: Date, now: Date) {
  return Math.max(
    0,
    Math.round(
      (startOfDay(now).getTime() - startOfDay(date).getTime()) / DAY_MS,
    ),
  );
}

export function buildLastPerformedSessionByTemplateId(
  sessions: WorkoutSessionRow[],
  sessionIdsWithSets: Set<string>,
) {
  const lastSessionByTemplateId = new Map<string, WorkoutSessionRow>();

  for (const session of sessions) {
    if (
      !session.templateId ||
      session.status === "cancelled" ||
      !sessionIdsWithSets.has(session.id)
    ) {
      continue;
    }

    const current = lastSessionByTemplateId.get(session.templateId);

    if (
      !current ||
      workoutSessionPerformedAt(session).getTime() >
        workoutSessionPerformedAt(current).getTime()
    ) {
      lastSessionByTemplateId.set(session.templateId, session);
    }
  }

  return lastSessionByTemplateId;
}
