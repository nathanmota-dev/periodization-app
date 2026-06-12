import { NextResponse } from "next/server";

import {
  handleApiError,
  parseDto,
  parseJsonBody,
} from "@/lib/api/errors";
import { updateAdminExerciseSchema } from "@/lib/admin/dtos";
import {
  deleteAdminExercise,
  updateAdminExercise,
} from "@/lib/admin/admin-exercises.service";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{
    exerciseId: string;
  }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { exerciseId } = await context.params;
    const body = await parseJsonBody(request);
    const payload = parseDto(updateAdminExerciseSchema, body);

    return NextResponse.json(await updateAdminExercise(exerciseId, payload));
  } catch (error) {
    return handleApiError(error, "PATCH /api/admin/exercises/[exerciseId]");
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { exerciseId } = await context.params;

    return NextResponse.json(await deleteAdminExercise(exerciseId));
  } catch (error) {
    return handleApiError(error, "DELETE /api/admin/exercises/[exerciseId]");
  }
}
