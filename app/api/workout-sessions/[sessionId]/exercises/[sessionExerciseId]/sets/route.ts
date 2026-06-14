import { NextResponse } from "next/server";

import {
  handleApiError,
  parseDto,
  parseJsonBody,
} from "@/lib/api/errors";
import { createWorkoutSetSchema } from "@/lib/workouts/dtos";
import { addWorkoutSet } from "@/lib/workouts/workout-sessions.service";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{
    sessionId: string;
    sessionExerciseId: string;
  }>;
};

export async function POST(request: Request, context: RouteContext) {
  try {
    const { sessionId, sessionExerciseId } = await context.params;
    const body = await parseJsonBody(request);
    const payload = parseDto(createWorkoutSetSchema, body);

    return NextResponse.json(
      await addWorkoutSet(sessionId, sessionExerciseId, payload),
      {
        status: 201,
      },
    );
  } catch (error) {
    return handleApiError(
      error,
      "POST /api/workout-sessions/[sessionId]/exercises/[sessionExerciseId]/sets",
    );
  }
}
