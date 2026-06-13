import { z } from "zod";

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
