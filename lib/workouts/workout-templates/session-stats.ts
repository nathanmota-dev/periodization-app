import { inArray } from "drizzle-orm";

import { db } from "@/lib/db";
import {
  personalRecords,
  sessionExercises,
  workoutSets,
} from "@/lib/db/schema";

import { isValidTrainingSet } from "./is-valid-training-set";
import { roundVolume } from "./round-volume";
import type { SessionStats } from "./types";

export async function fetchSessionStats(sessionIds: string[]) {
  const sessionStatsBySessionId = new Map<string, SessionStats>();

  for (const sessionId of sessionIds) {
    sessionStatsBySessionId.set(sessionId, {
      validSetCount: 0,
      volumeKg: 0,
      prCount: 0,
    });
  }

  if (!sessionIds.length) {
    return sessionStatsBySessionId;
  }

  const sessionExerciseRows = await db
    .select()
    .from(sessionExercises)
    .where(inArray(sessionExercises.sessionId, sessionIds));
  const sessionIdByExerciseId = new Map(
    sessionExerciseRows.map((sessionExercise) => [
      sessionExercise.id,
      sessionExercise.sessionId,
    ]),
  );
  const sessionExerciseIds = sessionExerciseRows.map(
    (sessionExercise) => sessionExercise.id,
  );

  if (sessionExerciseIds.length) {
    const setRows = await db
      .select()
      .from(workoutSets)
      .where(inArray(workoutSets.sessionExerciseId, sessionExerciseIds));

    for (const set of setRows) {
      if (!isValidTrainingSet(set)) {
        continue;
      }

      const sessionId = sessionIdByExerciseId.get(set.sessionExerciseId);

      if (!sessionId) {
        continue;
      }

      const stats = sessionStatsBySessionId.get(sessionId) ?? {
        validSetCount: 0,
        volumeKg: 0,
        prCount: 0,
      };

      stats.validSetCount += 1;
      stats.volumeKg = roundVolume(stats.volumeKg + set.loadKg * set.reps);
      sessionStatsBySessionId.set(sessionId, stats);
    }
  }

  const prRows = await db
    .select({
      sessionId: personalRecords.sessionId,
    })
    .from(personalRecords)
    .where(inArray(personalRecords.sessionId, sessionIds));

  for (const pr of prRows) {
    if (!pr.sessionId) {
      continue;
    }

    const stats = sessionStatsBySessionId.get(pr.sessionId) ?? {
      validSetCount: 0,
      volumeKg: 0,
      prCount: 0,
    };

    stats.prCount += 1;
    sessionStatsBySessionId.set(pr.sessionId, stats);
  }

  return sessionStatsBySessionId;
}
