import { NextResponse } from "next/server";

import {
  handleApiError,
  parseDto,
  parseJsonBody,
} from "@/lib/api/errors";
import { duplicateWorkoutTemplateSchema } from "@/lib/workouts/dtos";
import { duplicateWorkoutTemplate } from "@/lib/workouts/workout-templates.service";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{
    templateId: string;
  }>;
};

export async function POST(request: Request, context: RouteContext) {
  try {
    const { templateId } = await context.params;
    const body = await parseJsonBody(request);
    const payload = parseDto(duplicateWorkoutTemplateSchema, body);

    return NextResponse.json(
      await duplicateWorkoutTemplate(templateId, payload),
      {
        status: 201,
      },
    );
  } catch (error) {
    return handleApiError(
      error,
      "POST /api/workout-templates/[templateId]/duplicate",
    );
  }
}
