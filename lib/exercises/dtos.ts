import { z } from "zod";

import { setTypes } from "@/lib/db/schema";

const nonEmptyTextSchema = z.string().trim().min(1).max(120);
const optionalTextSchema = nonEmptyTextSchema.optional();

export const setTypeSchema = z.enum(setTypes);

export const exerciseDtoSchema = z.object({
  id: z.string(),
  name: z.string(),
  muscleGroup: z.string(),
  equipment: z.string(),
  movementPattern: z.string().optional(),
  source: z.enum(["global", "custom"]),
  isFavorite: z.boolean(),
});

export const exerciseFiltersDtoSchema = z.object({
  muscleGroups: z.array(z.string()),
  equipment: z.array(z.string()),
  movementPatterns: z.array(z.string()),
});

export const lastPerformanceDtoSchema = z.object({
  sessionId: z.string(),
  sessionDate: z.string(),
  setType: setTypeSchema,
  loadKg: z.number(),
  reps: z.number().int().min(0),
  log: z.string().optional(),
});

export const exerciseProgressHistoryItemDtoSchema = z.object({
  sessionId: z.string(),
  date: z.string(),
  dateLabel: z.string(),
  setCount: z.number().int().min(0),
  mainSetType: setTypeSchema,
  bestSet: z.object({
    loadKg: z.number(),
    reps: z.number().int().min(0),
  }),
  isPr: z.boolean(),
  log: z.string().optional(),
});

export const listExercisesQuerySchema = z
  .object({
    q: optionalTextSchema,
    muscleGroup: optionalTextSchema,
    equipment: optionalTextSchema,
    movementPattern: optionalTextSchema,
    favorite: z
      .enum(["true", "false"])
      .transform((value) => value === "true")
      .optional(),
  })
  .strict();

export const createExerciseSchema = z
  .object({
    name: nonEmptyTextSchema,
    muscleGroup: nonEmptyTextSchema,
    equipment: nonEmptyTextSchema,
    movementPattern: optionalTextSchema,
  })
  .strict();

export const setExerciseFavoriteSchema = z
  .object({
    favorite: z.boolean(),
  })
  .strict();

export const exerciseProgressQuerySchema = z
  .object({
    metric: z.enum(["load", "volume"]).default("load"),
  })
  .strict();

export const listExercisesResponseSchema = z.object({
  exercises: z.array(exerciseDtoSchema),
  filters: exerciseFiltersDtoSchema,
});

export const exerciseResponseSchema = z.object({
  exercise: exerciseDtoSchema,
});

export const lastPerformanceResponseSchema = z.object({
  exerciseId: z.string(),
  lastPerformance: lastPerformanceDtoSchema.nullable(),
});

export const exerciseProgressResponseSchema = z.object({
  exercise: exerciseDtoSchema,
  metrics: z.object({
    bestLoadKg: z.number().min(0),
    estimatedOneRmKg: z.number().min(0),
    lastVolumeKg: z.number().min(0),
  }),
  chart: z.array(
    z.object({
      date: z.string(),
      label: z.string(),
      loadKg: z.number().optional(),
      volumeKg: z.number().optional(),
    }),
  ),
  history: z.array(exerciseProgressHistoryItemDtoSchema),
});

export type ExerciseDto = z.infer<typeof exerciseDtoSchema>;
export type ExerciseFiltersDto = z.infer<typeof exerciseFiltersDtoSchema>;
export type LastPerformanceDto = z.infer<typeof lastPerformanceDtoSchema>;
export type ExerciseProgressHistoryItemDto = z.infer<
  typeof exerciseProgressHistoryItemDtoSchema
>;
export type ListExercisesQueryDto = z.infer<typeof listExercisesQuerySchema>;
export type CreateExercisePayloadDto = z.infer<typeof createExerciseSchema>;
export type SetExerciseFavoritePayloadDto = z.infer<
  typeof setExerciseFavoriteSchema
>;
export type ExerciseProgressQueryDto = z.infer<
  typeof exerciseProgressQuerySchema
>;
export type ListExercisesResponseDto = z.infer<
  typeof listExercisesResponseSchema
>;
export type ExerciseResponseDto = z.infer<typeof exerciseResponseSchema>;
export type LastPerformanceResponseDto = z.infer<
  typeof lastPerformanceResponseSchema
>;
export type ExerciseProgressResponseDto = z.infer<
  typeof exerciseProgressResponseSchema
>;
