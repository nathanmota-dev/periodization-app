import { asc, inArray } from "drizzle-orm";

import { db } from "@/lib/db";
import { templateExercises } from "@/lib/db/schema";

export async function fetchTemplateExerciseRows(templateIds: string[]) {
  if (!templateIds.length) {
    return [];
  }

  return db
    .select()
    .from(templateExercises)
    .where(inArray(templateExercises.templateId, templateIds))
    .orderBy(asc(templateExercises.order));
}
