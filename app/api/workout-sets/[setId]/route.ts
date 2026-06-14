import { NextResponse } from "next/server";

import {
  handleApiError,
  parseDto,
  parseJsonBody,
} from "@/lib/api/errors";
import { updateWorkoutSetSchema } from "@/lib/workouts/dtos";
import {
  deleteWorkoutSet,
  updateWorkoutSet,
} from "@/lib/workouts/workout-sessions.service";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{
    setId: string;
  }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { setId } = await context.params;
    const body = await parseJsonBody(request);
    const payload = parseDto(updateWorkoutSetSchema, body);

    return NextResponse.json(await updateWorkoutSet(setId, payload));
  } catch (error) {
    return handleApiError(error, "PATCH /api/workout-sets/[setId]");
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { setId } = await context.params;

    return NextResponse.json(await deleteWorkoutSet(setId));
  } catch (error) {
    return handleApiError(error, "DELETE /api/workout-sets/[setId]");
  }
}
