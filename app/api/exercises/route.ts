import { NextResponse } from "next/server";

import {
  handleApiError,
  parseDto,
  parseJsonBody,
} from "@/lib/api/errors";
import {
  createExerciseSchema,
  listExercisesQuerySchema,
} from "@/lib/exercises/dtos";
import { createExercise, listExercises } from "@/lib/exercises/exercises.service";

export const runtime = "nodejs";

function queryValue(searchParams: URLSearchParams, key: string) {
  return searchParams.get(key) ?? undefined;
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const query = parseDto(listExercisesQuerySchema, {
      q: queryValue(url.searchParams, "q"),
      muscleGroup: queryValue(url.searchParams, "muscleGroup"),
      equipment: queryValue(url.searchParams, "equipment"),
      movementPattern: queryValue(url.searchParams, "movementPattern"),
      favorite: queryValue(url.searchParams, "favorite"),
    });

    return NextResponse.json(await listExercises(query));
  } catch (error) {
    return handleApiError(error, "GET /api/exercises");
  }
}

export async function POST(request: Request) {
  try {
    const body = await parseJsonBody(request);
    const payload = parseDto(createExerciseSchema, body);

    return NextResponse.json(await createExercise(payload), {
      status: 201,
    });
  } catch (error) {
    return handleApiError(error, "POST /api/exercises");
  }
}
