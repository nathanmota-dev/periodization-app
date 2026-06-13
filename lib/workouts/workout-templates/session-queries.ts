import { and, desc, eq, inArray } from "drizzle-orm";

import { db } from "@/lib/db";
import {
  workoutSessions,
  type WorkoutSessionRow,
} from "@/lib/db/schema";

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
