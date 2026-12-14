import { z } from "zod";

export const roleSchema = z.enum(["user", "admin"]);

export const userPreferencesSchema = z.object({
  loadUnit: z.literal("kg"),
  theme: z.enum(["dark", "light"]),
  defaultRestSeconds: z.number().int().min(30).max(600),
});

export const updateUserPreferencesSchema = userPreferencesSchema
  .partial()
  .strict();

export const userDtoSchema = z.object({
  id: z.string(),
  name: z.string(),
  initials: z.string(),
  image: z.string().nullable(),
  email: z.email(),
  role: roleSchema,
  preferences: userPreferencesSchema,
});

export const getMeResponseSchema = z.object({
  user: userDtoSchema.nullable(),
});

export const logoutResponseSchema = z.object({
  success: z.literal(true),
});

export type RoleDto = z.infer<typeof roleSchema>;
export type UserPreferencesDto = z.infer<typeof userPreferencesSchema>;
export type UserDto = z.infer<typeof userDtoSchema>;
export type GetMeResponseDto = z.infer<typeof getMeResponseSchema>;
export type LogoutResponseDto = z.infer<typeof logoutResponseSchema>;
export type UpdateUserPreferencesPayloadDto = z.infer<
  typeof updateUserPreferencesSchema
>;
