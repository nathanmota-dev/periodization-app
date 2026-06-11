import { z } from "zod";

import { userDtoSchema, userPreferencesSchema } from "@/lib/auth/dtos";

export const profileTotalsSchema = z.object({
  workouts: z.number().int().min(0),
  validSets: z.number().int().min(0),
  prs: z.number().int().min(0),
});

export const profileResponseSchema = z.object({
  user: userDtoSchema,
  totals: profileTotalsSchema,
});

export const updateProfilePreferencesResponseSchema = z.object({
  preferences: userPreferencesSchema,
});

export type ProfileTotalsDto = z.infer<typeof profileTotalsSchema>;
export type ProfileResponseDto = z.infer<typeof profileResponseSchema>;
export type UpdateProfilePreferencesResponseDto = z.infer<
  typeof updateProfilePreferencesResponseSchema
>;
