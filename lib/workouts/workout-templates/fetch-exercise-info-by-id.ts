import { inArray } from "drizzle-orm";

import { db } from "@/lib/db";
import { exercises } from "@/lib/db/schema";

import type { TemplateExerciseInfo } from "./types";

export async function fetchExerciseInfoById(exerciseIds: string[]) {
  const uniqueIds = [...new Set(exerciseIds)];
  const exerciseInfoById = new Map<string, TemplateExerciseInfo>();

  if (!uniqueIds.length) {
    return exerciseInfoById;
  }

  const rows = await db
    .select({
      id: exercises.id,
      name: exercises.name,
      muscleGroup: exercises.muscleGroup,
      equipment: exercises.equipment,
    })
    .from(exercises)
    .where(inArray(exercises.id, uniqueIds));

  for (const { id, ...info } of rows) {
    exerciseInfoById.set(id, info);
  }

  return exerciseInfoById;
}
