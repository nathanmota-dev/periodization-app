import { NextResponse } from "next/server";

import {
  handleApiError,
  parseDto,
  parseJsonBody,
} from "@/lib/api/errors";
import { updateSessionExerciseLogSchema } from "@/lib/workouts/dtos";
import { updateSessionExerciseLog } from "@/lib/workouts/workout-sessions.service";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{
    sessionId: string;
    sessionExerciseId: string;
  }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { sessionId, sessionExerciseId } = await context.params;
    const body = await parseJsonBody(request);
    const payload = parseDto(updateSessionExerciseLogSchema, body);

    return NextResponse.json(
      await updateSessionExerciseLog(sessionId, sessionExerciseId, payload),
    );
  } catch (error) {
    return handleApiError(
      error,
      "PATCH /api/workout-sessions/[sessionId]/exercises/[sessionExerciseId]/log",
    );
  }
}
