import { NextResponse } from "next/server";

import { handleApiError } from "@/lib/api/errors";
import { getExerciseLastPerformance } from "@/lib/exercises/exercises.service";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{
    exerciseId: string;
  }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { exerciseId } = await context.params;

    return NextResponse.json(await getExerciseLastPerformance(exerciseId));
  } catch (error) {
    return handleApiError(
      error,
      "GET /api/exercises/[exerciseId]/last-performance",
    );
  }
}
