import { NextResponse } from "next/server";

import {
  handleApiError,
  parseDto,
  parseJsonBody,
} from "@/lib/api/errors";
import { reorderTemplateExercisesSchema } from "@/lib/workouts/dtos";
import { reorderTemplateExercises } from "@/lib/workouts/workout-templates.service";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{
    templateId: string;
  }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { templateId } = await context.params;
    const body = await parseJsonBody(request);
    const payload = parseDto(reorderTemplateExercisesSchema, body);

    return NextResponse.json(
      await reorderTemplateExercises(templateId, payload),
    );
  } catch (error) {
    return handleApiError(
      error,
      "PATCH /api/workout-templates/[templateId]/exercises/reorder",
    );
  }
}
