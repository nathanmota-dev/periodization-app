import { NextResponse } from "next/server";

import {
  handleApiError,
  parseDto,
  parseJsonBody,
} from "@/lib/api/errors";
import { updateWorkoutSessionSchema } from "@/lib/workouts/dtos";
import {
  getWorkoutSession,
  updateWorkoutSession,
} from "@/lib/workouts/workout-sessions.service";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{
    sessionId: string;
  }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { sessionId } = await context.params;

    return NextResponse.json(await getWorkoutSession(sessionId));
  } catch (error) {
    return handleApiError(error, "GET /api/workout-sessions/[sessionId]");
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { sessionId } = await context.params;
    const body = await parseJsonBody(request);
    const payload = parseDto(updateWorkoutSessionSchema, body);

    return NextResponse.json(await updateWorkoutSession(sessionId, payload));
  } catch (error) {
    return handleApiError(error, "PATCH /api/workout-sessions/[sessionId]");
  }
}
