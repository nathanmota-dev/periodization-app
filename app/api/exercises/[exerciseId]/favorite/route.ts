import { NextResponse } from "next/server";

import {
  handleApiError,
  parseDto,
  parseJsonBody,
} from "@/lib/api/errors";
import { setExerciseFavoriteSchema } from "@/lib/exercises/dtos";
import { setExerciseFavorite } from "@/lib/exercises/exercises.service";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{
    exerciseId: string;
  }>;
};

export async function PUT(request: Request, context: RouteContext) {
  try {
    const { exerciseId } = await context.params;
    const body = await parseJsonBody(request);
    const payload = parseDto(setExerciseFavoriteSchema, body);

    return NextResponse.json(await setExerciseFavorite(exerciseId, payload));
  } catch (error) {
    return handleApiError(error, "PUT /api/exercises/[exerciseId]/favorite");
  }
}
