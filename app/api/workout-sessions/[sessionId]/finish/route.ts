import { NextResponse } from "next/server";

import { handleApiError } from "@/lib/api/errors";
import { finishWorkoutSession } from "@/lib/workouts/workout-sessions.service";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{
    sessionId: string;
  }>;
};

export async function POST(_request: Request, context: RouteContext) {
  try {
    const { sessionId } = await context.params;

    return NextResponse.json(await finishWorkoutSession(sessionId));
  } catch (error) {
    return handleApiError(
      error,
      "POST /api/workout-sessions/[sessionId]/finish",
    );
  }
}
