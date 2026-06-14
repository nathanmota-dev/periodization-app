import { NextResponse } from "next/server";

import { handleApiError } from "@/lib/api/errors";
import { getActiveWorkoutSession } from "@/lib/workouts/workout-sessions.service";

export const runtime = "nodejs";

export async function GET() {
  try {
    return NextResponse.json(await getActiveWorkoutSession());
  } catch (error) {
    return handleApiError(error, "GET /api/workout-sessions/active");
  }
}
