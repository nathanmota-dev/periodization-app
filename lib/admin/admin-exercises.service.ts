import { and, asc, eq, isNull, or, sql } from "drizzle-orm";

import { ApiError, forbiddenError, unauthorizedError } from "@/lib/api/errors";
import { requireCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { exercises, type ExerciseRow, type NewExerciseRow } from "@/lib/db/schema";

import type {
  AdminExerciseDto,
  AdminExerciseResponseDto,
  CreateAdminExercisePayloadDto,
  DeleteAdminExerciseResponseDto,
  ListAdminExercisesQueryDto,
  ListAdminExercisesResponseDto,
  UpdateAdminExercisePayloadDto,
} from "./dtos";

function exerciseNotFoundError(exerciseId: string) {
  return new ApiError({
    code: "EXERCISE_NOT_FOUND",
    message: "The requested global exercise was not found.",
    status: 404,
    details: {
      exerciseId,
    },
  });
}

function toIsoString(date: Date) {
  return date.toISOString();
}

export function toAdminExerciseDto(exercise: ExerciseRow): AdminExerciseDto {
  return {
    id: exercise.id,
    name: exercise.name,
    muscleGroup: exercise.muscleGroup,
    equipment: exercise.equipment,
    movementPattern: exercise.movementPattern ?? undefined,
    source: "global",
    createdAt: toIsoString(exercise.createdAt),
    updatedAt: toIsoString(exercise.updatedAt),
    archivedAt: exercise.archivedAt
      ? toIsoString(exercise.archivedAt)
      : undefined,
  };
}

export async function requireAdminUser() {
  const user = await requireCurrentUser();

  if (!user) {
    throw unauthorizedError();
  }

  if (user.role !== "admin") {
    throw forbiddenError();
  }

  return user;
}

function containsInsensitive(column: unknown, value: string) {
  return sql`lower(${column}) like ${`%${value.toLowerCase()}%`}`;
}

export async function listAdminExercises(
  query: ListAdminExercisesQueryDto,
): Promise<ListAdminExercisesResponseDto> {
  await requireAdminUser();

  const filters = [eq(exercises.source, "global")];

  if (!query.includeArchived) {
    filters.push(isNull(exercises.archivedAt));
  }

  if (query.q) {
    filters.push(
      or(
        containsInsensitive(exercises.name, query.q),
        containsInsensitive(exercises.muscleGroup, query.q),
        containsInsensitive(exercises.equipment, query.q),
      )!,
    );
  }

  if (query.muscleGroup) {
    filters.push(eq(exercises.muscleGroup, query.muscleGroup));
  }

  if (query.equipment) {
    filters.push(eq(exercises.equipment, query.equipment));
  }

  const rows = await db
    .select()
    .from(exercises)
    .where(and(...filters))
    .orderBy(asc(exercises.name));

  return {
    exercises: rows.map(toAdminExerciseDto),
  };
}

export async function createAdminExercise(
  payload: CreateAdminExercisePayloadDto,
): Promise<AdminExerciseResponseDto> {
  await requireAdminUser();

  const [exercise] = await db
    .insert(exercises)
    .values({
      ...payload,
      source: "global",
      userId: null,
    })
    .returning();

  return {
    exercise: toAdminExerciseDto(exercise),
  };
}

export async function updateAdminExercise(
  exerciseId: string,
  payload: UpdateAdminExercisePayloadDto,
): Promise<AdminExerciseResponseDto> {
  await requireAdminUser();

  const { archived, ...exerciseFields } = payload;
  const values: Partial<NewExerciseRow> = {
    ...exerciseFields,
    updatedAt: new Date(),
  };

  if (archived !== undefined) {
    values.archivedAt = archived ? new Date() : null;
  }

  const [exercise] = await db
    .update(exercises)
    .set(values)
    .where(and(eq(exercises.id, exerciseId), eq(exercises.source, "global")))
    .returning();

  if (!exercise) {
    throw exerciseNotFoundError(exerciseId);
  }

  return {
    exercise: toAdminExerciseDto(exercise),
  };
}

export async function deleteAdminExercise(
  exerciseId: string,
): Promise<DeleteAdminExerciseResponseDto> {
  await requireAdminUser();

  const archivedAt = new Date();
  const [exercise] = await db
    .update(exercises)
    .set({
      archivedAt,
      updatedAt: archivedAt,
    })
    .where(and(eq(exercises.id, exerciseId), eq(exercises.source, "global")))
    .returning();

  if (!exercise) {
    throw exerciseNotFoundError(exerciseId);
  }

  return { success: true };
}
