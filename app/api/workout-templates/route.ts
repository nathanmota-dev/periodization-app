import { NextResponse } from "next/server";

import {
  handleApiError,
  parseDto,
  parseJsonBody,
} from "@/lib/api/errors";
import { createWorkoutTemplateSchema } from "@/lib/workouts/dtos";
import {
  createWorkoutTemplate,
  listWorkoutTemplates,
} from "@/lib/workouts/workout-templates.service";

export const runtime = "nodejs";

export async function GET() {
  try {
    return NextResponse.json(await listWorkoutTemplates());
  } catch (error) {
    return handleApiError(error, "GET /api/workout-templates");
  }
}

export async function POST(request: Request) {
  try {
    const body = await parseJsonBody(request);
    const payload = parseDto(createWorkoutTemplateSchema, body);

    return NextResponse.json(await createWorkoutTemplate(payload), {
      status: 201,
    });
  } catch (error) {
    return handleApiError(error, "POST /api/workout-templates");
  }
}
