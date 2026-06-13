import { and, eq, isNull } from "drizzle-orm";

import { db } from "@/lib/db";
import { workoutTemplates } from "@/lib/db/schema";

import type { DeleteWorkoutTemplateResponseDto } from "../dtos";
import { requireWorkoutUser } from "./auth";
import { templateNotFoundError } from "./errors";

export async function deleteWorkoutTemplate(
  templateId: string,
): Promise<DeleteWorkoutTemplateResponseDto> {
  const user = await requireWorkoutUser();
  const archivedAt = new Date();
  const [template] = await db
    .update(workoutTemplates)
    .set({
      archivedAt,
      updatedAt: archivedAt,
    })
    .where(
      and(
        eq(workoutTemplates.id, templateId),
        eq(workoutTemplates.userId, user.id),
        isNull(workoutTemplates.archivedAt),
      ),
    )
    .returning();

  if (!template) {
    throw templateNotFoundError(templateId);
  }

  return {
    success: true,
  };
}
