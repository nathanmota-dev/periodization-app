import { z } from "zod";

const nonEmptyTextSchema = z.string().trim().min(1).max(120);
const optionalTextSchema = nonEmptyTextSchema.optional();

export const adminExerciseDtoSchema = z.object({
  id: z.string(),
  name: z.string(),
  muscleGroup: z.string(),
  equipment: z.string(),
  movementPattern: z.string().optional(),
  source: z.literal("global"),
  createdAt: z.string(),
  updatedAt: z.string(),
  archivedAt: z.string().optional(),
});

export const listAdminExercisesQuerySchema = z
  .object({
    q: optionalTextSchema,
    muscleGroup: optionalTextSchema,
    equipment: optionalTextSchema,
    includeArchived: z
      .enum(["true", "false"])
      .transform((value) => value === "true")
      .optional(),
  })
  .strict();

export const createAdminExerciseSchema = z
  .object({
    name: nonEmptyTextSchema,
    muscleGroup: nonEmptyTextSchema,
    equipment: nonEmptyTextSchema,
    movementPattern: optionalTextSchema,
  })
  .strict();

export const updateAdminExerciseSchema = z
  .object({
    name: optionalTextSchema,
    muscleGroup: optionalTextSchema,
    equipment: optionalTextSchema,
    movementPattern: optionalTextSchema,
    archived: z.boolean().optional(),
  })
  .strict();

export const listAdminExercisesResponseSchema = z.object({
  exercises: z.array(adminExerciseDtoSchema),
});

export const adminExerciseResponseSchema = z.object({
  exercise: adminExerciseDtoSchema,
});

export const deleteAdminExerciseResponseSchema = z.object({
  success: z.literal(true),
});

export type AdminExerciseDto = z.infer<typeof adminExerciseDtoSchema>;
export type ListAdminExercisesQueryDto = z.infer<
  typeof listAdminExercisesQuerySchema
>;
export type CreateAdminExercisePayloadDto = z.infer<
  typeof createAdminExerciseSchema
>;
export type UpdateAdminExercisePayloadDto = z.infer<
  typeof updateAdminExerciseSchema
>;
export type ListAdminExercisesResponseDto = z.infer<
  typeof listAdminExercisesResponseSchema
>;
export type AdminExerciseResponseDto = z.infer<
  typeof adminExerciseResponseSchema
>;
export type DeleteAdminExerciseResponseDto = z.infer<
  typeof deleteAdminExerciseResponseSchema
>;
