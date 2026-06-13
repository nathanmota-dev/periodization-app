import { inArray } from "drizzle-orm";

import { db } from "@/lib/db";
import { exercises } from "@/lib/db/schema";

export async function fetchExerciseNameById(exerciseIds: string[]) {
  const uniqueIds = [...new Set(exerciseIds)];
  const exerciseNameById = new Map<string, string>();

  if (!uniqueIds.length) {
    return exerciseNameById;
  }

  const rows = await db
    .select({
      id: exercises.id,
      name: exercises.name,
    })
    .from(exercises)
    .where(inArray(exercises.id, uniqueIds));

  for (const row of rows) {
    exerciseNameById.set(row.id, row.name);
  }

  return exerciseNameById;
}
