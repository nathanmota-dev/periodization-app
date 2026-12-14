import { unauthorizedError } from "@/lib/api/errors";
import { requireCurrentUser } from "@/lib/auth/session";
import { updateUserPreferences } from "@/lib/auth/user.service";
import { getTrainingTotals } from "@/lib/dashboard/dashboard-statistics.service";

import type {
  ProfileResponseDto,
  UpdateProfilePreferencesResponseDto,
} from "./dtos";
import type { UpdateUserPreferencesPayloadDto } from "@/lib/auth/dtos";

export async function getAuthenticatedProfileUser() {
  const user = await requireCurrentUser();

  if (!user) {
    throw unauthorizedError();
  }

  return user;
}

export async function getProfile(): Promise<ProfileResponseDto> {
  const user = await getAuthenticatedProfileUser();

  return { user, totals: await getTrainingTotals(user.id) };
}

export async function updateProfilePreferences(
  userId: string,
  payload: UpdateUserPreferencesPayloadDto,
): Promise<UpdateProfilePreferencesResponseDto> {
  const preferences = await updateUserPreferences(userId, payload);

  return { preferences };
}
