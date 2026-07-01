import { and, desc, eq, inArray } from "drizzle-orm";

import { db } from "@/lib/db";
import {
  sessionExercises,
  workoutSessions,
  workoutSets,
  type WorkoutSessionRow,
} from "@/lib/db/schema";

import { buildLastPerformedSessionByTemplateId } from "./last-performed";

export async function fetchLastCompletedSessionsByTemplateId(
  userId: string,
  templateIds: string[],
) {
  const lastSessionByTemplateId = new Map<string, WorkoutSessionRow>();

  if (!templateIds.length) {
    return lastSessionByTemplateId;
  }

  const sessions = await db
    .select()
    .from(workoutSessions)
    .where(
      and(
        eq(workoutSessions.userId, userId),
        eq(workoutSessions.status, "completed"),
        inArray(workoutSessions.templateId, templateIds),
      ),
    )
    .orderBy(desc(workoutSessions.finishedAt), desc(workoutSessions.startedAt));

  for (const session of sessions) {
    if (!session.templateId || lastSessionByTemplateId.has(session.templateId)) {
      continue;
    }

    lastSessionByTemplateId.set(session.templateId, session);
  }

  return lastSessionByTemplateId;
}

export async function fetchLastPerformedSessionsByTemplateId(
  userId: string,
  templateIds: string[],
) {
  if (!templateIds.length) {
    return new Map<string, WorkoutSessionRow>();
  }

  const sessions = await db
    .select()
    .from(workoutSessions)
    .where(
      and(
        eq(workoutSessions.userId, userId),
        inArray(workoutSessions.status, ["completed", "in_progress"]),
        inArray(workoutSessions.templateId, templateIds),
      ),
    )
    .orderBy(desc(workoutSessions.finishedAt), desc(workoutSessions.startedAt));
  const sessionIds = sessions.map((session) => session.id);

  if (!sessionIds.length) {
    return new Map<string, WorkoutSessionRow>();
  }

  const sessionExerciseRows = await db
    .select()
    .from(sessionExercises)
    .where(inArray(sessionExercises.sessionId, sessionIds));
  const sessionIdBySessionExerciseId = new Map(
    sessionExerciseRows.map((sessionExercise) => [
      sessionExercise.id,
      sessionExercise.sessionId,
    ]),
  );
  const sessionExerciseIds = sessionExerciseRows.map(
    (sessionExercise) => sessionExercise.id,
  );

  if (!sessionExerciseIds.length) {
    return new Map<string, WorkoutSessionRow>();
  }

  const setRows = await db
    .select({
      sessionExerciseId: workoutSets.sessionExerciseId,
    })
    .from(workoutSets)
    .where(inArray(workoutSets.sessionExerciseId, sessionExerciseIds));
  const sessionIdsWithSets = new Set<string>();

  for (const set of setRows) {
    const sessionId = sessionIdBySessionExerciseId.get(set.sessionExerciseId);

    if (sessionId) {
      sessionIdsWithSets.add(sessionId);
    }
  }

  return buildLastPerformedSessionByTemplateId(sessions, sessionIdsWithSets);
}
