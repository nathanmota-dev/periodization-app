import { and, asc, eq, isNull } from "drizzle-orm";

import { db } from "@/lib/db";
import { workoutTemplates } from "@/lib/db/schema";

import type { ListWorkoutTemplatesResponseDto } from "../dtos";
import { requireWorkoutUser } from "./auth";
import { fetchActiveSession } from "./fetch-active-session";
import { fetchTemplateDtoData } from "./template-dto-data";
import { toWorkoutTemplateDto } from "./template-mappers";

export async function listWorkoutTemplates(): Promise<ListWorkoutTemplatesResponseDto> {
  const user = await requireWorkoutUser();
  const templates = await db
    .select()
    .from(workoutTemplates)
    .where(
      and(
        eq(workoutTemplates.userId, user.id),
        isNull(workoutTemplates.archivedAt),
      ),
    )
    .orderBy(asc(workoutTemplates.createdAt));
  const data = await fetchTemplateDtoData(user.id, templates);
  const templateDtos = templates.map((template) =>
    toWorkoutTemplateDto(template, data),
  );
  const exerciseCountByTemplateId = new Map(
    templateDtos.map((template) => [template.id, template.exerciseCount]),
  );
  const activeSession = await fetchActiveSession(
    user.id,
    exerciseCountByTemplateId,
  );

  return {
    activeSession,
    templates: templateDtos.map((template) => ({
      id: template.id,
      slug: template.slug,
      name: template.name,
      focus: template.focus,
      exerciseCount: template.exerciseCount,
      estimatedDurationMinutes: template.estimatedDurationMinutes,
      ...(template.lastValidSetCount === undefined
        ? {}
        : { lastValidSetCount: template.lastValidSetCount }),
    })),
  };
}
