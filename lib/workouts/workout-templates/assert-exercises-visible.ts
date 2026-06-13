import { and, eq, inArray, isNull, or } from "drizzle-orm";

import { db } from "@/lib/db";
import { exercises } from "@/lib/db/schema";

import { exerciseNotFoundError } from "./errors";

export async function assertExercisesVisible(
  userId: string,
  exerciseIds: string[],
) {
  const uniqueIds = [...new Set(exerciseIds)];

  if (!uniqueIds.length) {
    return;
  }

  const rows = await db
    .select({ id: exercises.id })
    .from(exercises)
    .where(
      and(
        inArray(exercises.id, uniqueIds),
        isNull(exercises.archivedAt),
        or(eq(exercises.source, "global"), eq(exercises.userId, userId))!,
      ),
    );
  const foundIds = new Set(rows.map((row) => row.id));
  const missingIds = uniqueIds.filter((id) => !foundIds.has(id));

  if (missingIds.length) {
    throw exerciseNotFoundError(missingIds);
  }
}
