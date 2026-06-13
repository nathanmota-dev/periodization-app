import { NextResponse } from "next/server";

import { handleApiError, parseDto } from "@/lib/api/errors";
import { exerciseProgressQuerySchema } from "@/lib/exercises/dtos";
import { getExerciseProgress } from "@/lib/exercises/exercises.service";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{
    exerciseId: string;
  }>;
};

function queryValue(searchParams: URLSearchParams, key: string) {
  return searchParams.get(key) ?? undefined;
}

export async function GET(request: Request, context: RouteContext) {
  try {
    const { exerciseId } = await context.params;
    const url = new URL(request.url);
    const query = parseDto(exerciseProgressQuerySchema, {
      metric: queryValue(url.searchParams, "metric"),
    });

    return NextResponse.json(await getExerciseProgress(exerciseId, query));
  } catch (error) {
    return handleApiError(error, "GET /api/exercises/[exerciseId]/progress");
  }
}
