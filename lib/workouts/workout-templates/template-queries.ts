import { and, eq, isNull } from "drizzle-orm";

import { db } from "@/lib/db";
import { workoutTemplates } from "@/lib/db/schema";

import { templateNotFoundError } from "./errors";

export async function fetchTemplateOrThrow(
  userId: string,
  templateId: string,
) {
  const [template] = await db
    .select()
    .from(workoutTemplates)
    .where(
      and(
        eq(workoutTemplates.id, templateId),
        eq(workoutTemplates.userId, userId),
        isNull(workoutTemplates.archivedAt),
      ),
    )
    .limit(1);

  if (!template) {
    throw templateNotFoundError(templateId);
  }

  return template;
}
