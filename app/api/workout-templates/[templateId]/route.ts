import { NextResponse } from "next/server";

import {
  handleApiError,
  parseDto,
  parseJsonBody,
} from "@/lib/api/errors";
import { updateWorkoutTemplateSchema } from "@/lib/workouts/dtos";
import {
  deleteWorkoutTemplate,
  getWorkoutTemplate,
  updateWorkoutTemplate,
} from "@/lib/workouts/workout-templates.service";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{
    templateId: string;
  }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { templateId } = await context.params;

    return NextResponse.json(await getWorkoutTemplate(templateId));
  } catch (error) {
    return handleApiError(error, "GET /api/workout-templates/[templateId]");
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { templateId } = await context.params;
    const body = await parseJsonBody(request);
    const payload = parseDto(updateWorkoutTemplateSchema, body);

    return NextResponse.json(await updateWorkoutTemplate(templateId, payload));
  } catch (error) {
    return handleApiError(error, "PATCH /api/workout-templates/[templateId]");
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { templateId } = await context.params;

    return NextResponse.json(await deleteWorkoutTemplate(templateId));
  } catch (error) {
    return handleApiError(error, "DELETE /api/workout-templates/[templateId]");
  }
}
