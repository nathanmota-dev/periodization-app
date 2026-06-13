import { and, desc, eq, inArray } from "drizzle-orm";

import { db } from "@/lib/db";
import {
  sessionExercises,
  workoutSessions,
  workoutSets,
} from "@/lib/db/schema";

import type { ListWorkoutTemplatesResponseDto } from "../dtos";

export async function fetchActiveSession(
  userId: string,
  exerciseCountByTemplateId: Map<string, number>,
): Promise<ListWorkoutTemplatesResponseDto["activeSession"]> {
  const [activeSession] = await db
    .select()
    .from(workoutSessions)
    .where(
      and(
        eq(workoutSessions.userId, userId),
        eq(workoutSessions.status, "in_progress"),
      ),
    )
    .orderBy(desc(workoutSessions.startedAt))
    .limit(1);

  if (!activeSession) {
    return null;
  }

  const sessionExerciseRows = await db
    .select()
    .from(sessionExercises)
    .where(eq(sessionExercises.sessionId, activeSession.id));
  const sessionExerciseIds = sessionExerciseRows.map(
    (sessionExercise) => sessionExercise.id,
  );
  const completedExerciseIds = new Set<string>();

  if (sessionExerciseIds.length) {
    const setRows = await db
      .select()
      .from(workoutSets)
      .where(inArray(workoutSets.sessionExerciseId, sessionExerciseIds));

    for (const set of setRows) {
      if (set.completed) {
        completedExerciseIds.add(set.sessionExerciseId);
      }
    }
  }

  return {
    sessionId: activeSession.id,
    templateName: activeSession.templateName,
    completedExerciseCount: completedExerciseIds.size,
    totalExerciseCount:
      sessionExerciseRows.length ||
      (activeSession.templateId
        ? exerciseCountByTemplateId.get(activeSession.templateId) ?? 0
        : 0),
  };
}
