import { NextResponse } from "next/server";

import { handleApiError } from "@/lib/api/errors";
import { repeatPreviousWorkoutSet } from "@/lib/workouts/workout-sessions.service";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{
    sessionId: string;
    sessionExerciseId: string;
  }>;
};

export async function POST(_request: Request, context: RouteContext) {
  try {
    const { sessionId, sessionExerciseId } = await context.params;

    return NextResponse.json(
      await repeatPreviousWorkoutSet(sessionId, sessionExerciseId),
      {
        status: 201,
      },
    );
  } catch (error) {
    return handleApiError(
      error,
      "POST /api/workout-sessions/[sessionId]/exercises/[sessionExerciseId]/sets/repeat-previous",
    );
  }
}
