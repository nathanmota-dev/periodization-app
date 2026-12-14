import { z } from "zod";

import {
  prTypes,
  setTypes,
  workoutSessionStatuses,
} from "@/lib/db/schema";

const nonEmptyTextSchema = z.string().trim().min(1).max(120);
const positiveIntegerSchema = z.number().int().positive();
const noteSchema = z
  .string()
  .trim()
  .max(500)
  .transform((value) => value || undefined)
  .optional();

export const templateExerciseDtoSchema = z.object({
  id: z.string(),
  exerciseId: z.string(),
  exerciseName: z.string(),
  muscleGroup: z.string().optional(),
  equipment: z.string().optional(),
  order: z.number().int(),
  plannedSets: z.number().int().min(1),
  targetRepRange: z.object({
    min: z.number().int().min(1),
    max: z.number().int().min(1),
  }),
  restSeconds: z.number().int().min(0),
  note: z.string().optional(),
});

export const workoutTemplateDtoSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  focus: z.string(),
  estimatedDurationMinutes: z.number().int().min(1),
  exerciseCount: z.number().int().min(0),
  lastValidSetCount: z.number().int().min(0).optional(),
  lastVolumeKg: z.number().min(0).optional(),
  lastPerformedAt: z.string().optional(),
  lastPerformedLabel: z.string().optional(),
  daysSinceLastPerformed: z.number().int().min(0).optional(),
  exercises: z.array(templateExerciseDtoSchema),
});

const targetRepRangePayloadSchema = z
  .object({
    min: z.number().int().min(1).max(100),
    max: z.number().int().min(1).max(100),
  })
  .strict()
  .superRefine((range, context) => {
    if (range.max < range.min) {
      context.addIssue({
        code: "custom",
        message: "Maximum target reps must be greater than or equal to minimum target reps.",
        path: ["max"],
      });
    }
  });

export const templateExercisePayloadSchema = z
  .object({
    exerciseId: z.string().trim().min(1),
    order: z.number().int().min(0),
    plannedSets: z.number().int().min(1).max(20),
    targetRepRange: targetRepRangePayloadSchema,
    restSeconds: z.number().int().min(0).max(900),
    note: noteSchema,
  })
  .strict();

export const updateTemplateExercisePayloadSchema =
  templateExercisePayloadSchema.extend({
    id: z.string().trim().min(1).optional(),
  });

function ensureUniqueOrders<T extends { order: number }>(
  exercises: T[],
  context: z.RefinementCtx,
) {
  const seenOrders = new Set<number>();

  exercises.forEach((exercise, index) => {
    if (seenOrders.has(exercise.order)) {
      context.addIssue({
        code: "custom",
        message: "Exercise order values must be unique.",
        path: [index, "order"],
      });
    }

    seenOrders.add(exercise.order);
  });
}

function ensureUniqueOptionalIds<T extends { id?: string }>(
  exercises: T[],
  context: z.RefinementCtx,
) {
  const seenIds = new Set<string>();

  exercises.forEach((exercise, index) => {
    if (!exercise.id) {
      return;
    }

    if (seenIds.has(exercise.id)) {
      context.addIssue({
        code: "custom",
        message: "Template exercise ids must be unique.",
        path: [index, "id"],
      });
    }

    seenIds.add(exercise.id);
  });
}

export const createWorkoutTemplateSchema = z
  .object({
    name: nonEmptyTextSchema,
    focus: nonEmptyTextSchema,
    estimatedDurationMinutes: positiveIntegerSchema.max(480).optional(),
    exercises: z
      .array(templateExercisePayloadSchema)
      .min(1)
      .superRefine(ensureUniqueOrders),
  })
  .strict();

export const updateWorkoutTemplateSchema = z
  .object({
    name: nonEmptyTextSchema.optional(),
    focus: nonEmptyTextSchema.optional(),
    estimatedDurationMinutes: positiveIntegerSchema.max(480).optional(),
    exercises: z
      .array(updateTemplateExercisePayloadSchema)
      .superRefine((exercises, context) => {
        ensureUniqueOrders(exercises, context);
        ensureUniqueOptionalIds(exercises, context);
      })
      .optional(),
  })
  .strict();

export const duplicateWorkoutTemplateSchema = z
  .object({
    name: nonEmptyTextSchema.optional(),
  })
  .strict();

export const reorderTemplateExercisesSchema = z
  .object({
    templateExerciseIds: z
      .array(z.string().trim().min(1))
      .superRefine((ids, context) => {
        const seenIds = new Set<string>();

        ids.forEach((id, index) => {
          if (seenIds.has(id)) {
            context.addIssue({
              code: "custom",
              message: "Template exercise ids must be unique.",
              path: [index],
            });
          }

          seenIds.add(id);
        });
      }),
  })
  .strict();

export const listWorkoutTemplatesResponseSchema = z.object({
  activeSession: z
    .object({
      sessionId: z.string(),
      templateName: z.string(),
      completedExerciseCount: z.number().int().min(0),
      totalExerciseCount: z.number().int().min(0),
    })
    .nullable(),
  templates: z.array(
    workoutTemplateDtoSchema.omit({
      exercises: true,
      lastVolumeKg: true,
    }),
  ),
});

export const workoutTemplateResponseSchema = z.object({
  template: workoutTemplateDtoSchema,
});

export const workoutTemplateDetailResponseSchema = z.object({
  template: workoutTemplateDtoSchema,
  lastSession: z
    .object({
      sessionId: z.string(),
      completedAt: z.string(),
      dateLabel: z.string(),
      validSetCount: z.number().int().min(0),
      prCount: z.number().int().min(0),
      volumeKg: z.number().min(0),
    })
    .nullable(),
});

export const deleteWorkoutTemplateResponseSchema = z.object({
  success: z.literal(true),
});

export const workoutSetTypeSchema = z.enum(setTypes);
export const workoutSessionStatusSchema = z.enum(workoutSessionStatuses);
export const personalRecordTypeSchema = z.enum(prTypes);

const sessionLogSchema = z.string().trim().max(2000);
const nonNegativeIntegerSchema = z.number().int().min(0);
const nonNegativeNumberSchema = z.number().min(0);

export const workoutSetDtoSchema = z.object({
  id: z.string(),
  order: z.number().int().min(0),
  type: workoutSetTypeSchema,
  loadKg: z.number().min(0),
  reps: z.number().int().min(0),
  completed: z.boolean(),
  countsForVolume: z.boolean(),
  completedAt: z.string().optional(),
});

/** What the template asks for. Missing when it no longer has the exercise. */
export const exercisePlanDtoSchema = z.object({
  plannedSets: z.number().int().min(1),
  targetRepRange: z.object({
    min: z.number().int().min(1),
    max: z.number().int().min(1),
  }),
  restSeconds: z.number().int().min(0),
  note: z.string().optional(),
});

export const previousPerformanceDtoSchema = z.object({
  loadKg: z.number().min(0),
  reps: z.number().int().min(0),
  setType: workoutSetTypeSchema,
  sessionDate: z.string(),
  log: z.string().optional(),
});

export const sessionExerciseDtoSchema = z.object({
  id: z.string(),
  exerciseId: z.string(),
  exerciseName: z.string(),
  muscleGroup: z.string(),
  equipment: z.string(),
  order: z.number().int().min(0),
  log: z.string().optional(),
  previousPerformance: previousPerformanceDtoSchema.optional(),
  plan: exercisePlanDtoSchema.optional(),
  sets: z.array(workoutSetDtoSchema),
});

export const sessionSummaryDtoSchema = z.object({
  totalSets: z.number().int().min(0),
  validSetCount: z.number().int().min(0),
  volumeKg: z.number().min(0),
  prCount: z.number().int().min(0),
});

export const workoutSessionDtoSchema = z.object({
  id: z.string(),
  templateId: z.string(),
  templateName: z.string(),
  focus: z.string(),
  status: workoutSessionStatusSchema,
  startedAt: z.string(),
  finishedAt: z.string().optional(),
  durationSeconds: z.number().int().min(0).optional(),
  currentExerciseOrder: z.number().int().min(0).optional(),
  exercises: z.array(sessionExerciseDtoSchema),
  summary: sessionSummaryDtoSchema,
});

export const personalRecordDtoSchema = z.object({
  id: z.string(),
  exerciseId: z.string(),
  exerciseName: z.string(),
  type: personalRecordTypeSchema,
  loadKg: z.number().min(0).optional(),
  reps: z.number().int().min(0).optional(),
  volumeKg: z.number().min(0).optional(),
  estimatedOneRmKg: z.number().min(0).optional(),
  achievedAt: z.string(),
});

export const createWorkoutSessionSchema = z
  .object({
    templateId: z.string().trim().min(1),
  })
  .strict();

export const updateWorkoutSessionSchema = z
  .object({
    currentExerciseOrder: nonNegativeIntegerSchema.optional(),
  })
  .strict();

export const updateSessionExerciseLogSchema = z
  .object({
    log: sessionLogSchema,
  })
  .strict();

export const createWorkoutSetSchema = z
  .object({
    type: workoutSetTypeSchema,
    loadKg: nonNegativeNumberSchema.max(10000),
    reps: nonNegativeIntegerSchema.max(1000),
    completed: z.boolean().optional(),
  })
  .strict();

export const updateWorkoutSetSchema = z
  .object({
    type: workoutSetTypeSchema.optional(),
    loadKg: nonNegativeNumberSchema.max(10000).optional(),
    reps: nonNegativeIntegerSchema.max(1000).optional(),
    completed: z.boolean().optional(),
  })
  .strict();

export const listWorkoutSessionsQuerySchema = z
  .object({
    status: z
      .enum(["completed", "in_progress", "cancelled"])
      .optional(),
    period: z.enum(["7d", "30d", "month", "all"]).default("7d"),
  })
  .strict();

export const workoutSessionResponseSchema = z.object({
  session: workoutSessionDtoSchema,
});

export const activeWorkoutSessionResponseSchema = z.object({
  session: workoutSessionDtoSchema.nullable(),
});

export const finishWorkoutSessionResponseSchema = z.object({
  session: workoutSessionDtoSchema,
  summaryByExercise: z.array(
    z.object({
      sessionExerciseId: z.string(),
      exerciseId: z.string(),
      exerciseName: z.string(),
      totalSets: z.number().int().min(0),
      validSetCount: z.number().int().min(0),
      prCount: z.number().int().min(0),
    }),
  ),
  prs: z.array(personalRecordDtoSchema),
});

export const cancelWorkoutSessionResponseSchema = z.object({
  success: z.literal(true),
});

export const sessionExerciseResponseSchema = z.object({
  sessionExercise: sessionExerciseDtoSchema,
});

export const workoutSetResponseSchema = z.object({
  set: workoutSetDtoSchema,
  sessionSummary: sessionSummaryDtoSchema,
});

export const repeatWorkoutSetResponseSchema = z.object({
  set: workoutSetDtoSchema,
});

export const deleteWorkoutSetResponseSchema = z.object({
  success: z.literal(true),
  sessionSummary: sessionSummaryDtoSchema,
});

export const listWorkoutSessionsResponseSchema = z.object({
  summary: z.object({
    workoutsInPeriod: z.number().int().min(0),
    validSetsInPeriod: z.number().int().min(0),
    prsInPeriod: z.number().int().min(0),
  }),
  sessions: z.array(
    z.object({
      id: z.string(),
      templateName: z.string(),
      focus: z.string(),
      completedAt: z.string(),
      dateLabel: z.string(),
      durationMinutes: z.number().int().min(0),
      validSetCount: z.number().int().min(0),
      prCount: z.number().int().min(0),
    }),
  ),
});

export type TemplateExerciseDto = z.infer<
  typeof templateExerciseDtoSchema
>;
export type WorkoutTemplateDto = z.infer<typeof workoutTemplateDtoSchema>;
export type TemplateExercisePayloadDto = z.infer<
  typeof templateExercisePayloadSchema
>;
export type UpdateTemplateExercisePayloadDto = z.infer<
  typeof updateTemplateExercisePayloadSchema
>;
export type CreateWorkoutTemplatePayloadDto = z.infer<
  typeof createWorkoutTemplateSchema
>;
export type UpdateWorkoutTemplatePayloadDto = z.infer<
  typeof updateWorkoutTemplateSchema
>;
export type DuplicateWorkoutTemplatePayloadDto = z.infer<
  typeof duplicateWorkoutTemplateSchema
>;
export type ReorderTemplateExercisesPayloadDto = z.infer<
  typeof reorderTemplateExercisesSchema
>;
export type ListWorkoutTemplatesResponseDto = z.infer<
  typeof listWorkoutTemplatesResponseSchema
>;
export type WorkoutTemplateResponseDto = z.infer<
  typeof workoutTemplateResponseSchema
>;
export type WorkoutTemplateDetailResponseDto = z.infer<
  typeof workoutTemplateDetailResponseSchema
>;
export type DeleteWorkoutTemplateResponseDto = z.infer<
  typeof deleteWorkoutTemplateResponseSchema
>;
export type WorkoutSetDto = z.infer<typeof workoutSetDtoSchema>;
export type ExercisePlanDto = z.infer<typeof exercisePlanDtoSchema>;
export type PreviousPerformanceDto = z.infer<
  typeof previousPerformanceDtoSchema
>;
export type SessionExerciseDto = z.infer<typeof sessionExerciseDtoSchema>;
export type SessionSummaryDto = z.infer<typeof sessionSummaryDtoSchema>;
export type WorkoutSessionDto = z.infer<typeof workoutSessionDtoSchema>;
export type PersonalRecordDto = z.infer<typeof personalRecordDtoSchema>;
export type CreateWorkoutSessionPayloadDto = z.infer<
  typeof createWorkoutSessionSchema
>;
export type UpdateWorkoutSessionPayloadDto = z.infer<
  typeof updateWorkoutSessionSchema
>;
export type UpdateSessionExerciseLogPayloadDto = z.infer<
  typeof updateSessionExerciseLogSchema
>;
export type CreateWorkoutSetPayloadDto = z.infer<
  typeof createWorkoutSetSchema
>;
export type UpdateWorkoutSetPayloadDto = z.infer<
  typeof updateWorkoutSetSchema
>;
export type ListWorkoutSessionsQueryDto = z.infer<
  typeof listWorkoutSessionsQuerySchema
>;
export type WorkoutSessionResponseDto = z.infer<
  typeof workoutSessionResponseSchema
>;
export type ActiveWorkoutSessionResponseDto = z.infer<
  typeof activeWorkoutSessionResponseSchema
>;
export type FinishWorkoutSessionResponseDto = z.infer<
  typeof finishWorkoutSessionResponseSchema
>;
export type CancelWorkoutSessionResponseDto = z.infer<
  typeof cancelWorkoutSessionResponseSchema
>;
export type SessionExerciseResponseDto = z.infer<
  typeof sessionExerciseResponseSchema
>;
export type WorkoutSetResponseDto = z.infer<
  typeof workoutSetResponseSchema
>;
export type RepeatWorkoutSetResponseDto = z.infer<
  typeof repeatWorkoutSetResponseSchema
>;
export type DeleteWorkoutSetResponseDto = z.infer<
  typeof deleteWorkoutSetResponseSchema
>;
export type ListWorkoutSessionsResponseDto = z.infer<
  typeof listWorkoutSessionsResponseSchema
>;
