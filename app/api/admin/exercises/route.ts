import { NextResponse } from "next/server";

import {
  handleApiError,
  parseDto,
  parseJsonBody,
} from "@/lib/api/errors";
import {
  createAdminExerciseSchema,
  listAdminExercisesQuerySchema,
} from "@/lib/admin/dtos";
import {
  createAdminExercise,
  listAdminExercises,
} from "@/lib/admin/admin-exercises.service";

export const runtime = "nodejs";

function queryValue(searchParams: URLSearchParams, key: string) {
  return searchParams.get(key) ?? undefined;
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const query = parseDto(listAdminExercisesQuerySchema, {
      q: queryValue(url.searchParams, "q"),
      muscleGroup: queryValue(url.searchParams, "muscleGroup"),
      equipment: queryValue(url.searchParams, "equipment"),
      includeArchived: queryValue(url.searchParams, "includeArchived"),
    });

    return NextResponse.json(await listAdminExercises(query));
  } catch (error) {
    return handleApiError(error, "GET /api/admin/exercises");
  }
}

export async function POST(request: Request) {
  try {
    const body = await parseJsonBody(request);
    const payload = parseDto(createAdminExerciseSchema, body);

    return NextResponse.json(await createAdminExercise(payload), {
      status: 201,
    });
  } catch (error) {
    return handleApiError(error, "POST /api/admin/exercises");
  }
}
