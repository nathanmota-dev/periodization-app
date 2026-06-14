import { NextResponse } from "next/server";

import {
  handleApiError,
  parseDto,
  parseJsonBody,
} from "@/lib/api/errors";
import {
  createWorkoutSessionSchema,
  listWorkoutSessionsQuerySchema,
} from "@/lib/workouts/dtos";
import {
  createWorkoutSession,
  listWorkoutSessions,
} from "@/lib/workouts/workout-sessions.service";

export const runtime = "nodejs";

function queryValue(searchParams: URLSearchParams, key: string) {
  return searchParams.get(key) ?? undefined;
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const query = parseDto(listWorkoutSessionsQuerySchema, {
      status: queryValue(url.searchParams, "status"),
      period: queryValue(url.searchParams, "period"),
    });

    return NextResponse.json(await listWorkoutSessions(query));
  } catch (error) {
    return handleApiError(error, "GET /api/workout-sessions");
  }
}

export async function POST(request: Request) {
  try {
    const body = await parseJsonBody(request);
    const payload = parseDto(createWorkoutSessionSchema, body);

    return NextResponse.json(await createWorkoutSession(payload), {
      status: 201,
    });
  } catch (error) {
    return handleApiError(error, "POST /api/workout-sessions");
  }
}
