import { unauthorizedError } from "@/lib/api/errors";
import { requireCurrentUser } from "@/lib/auth/session";
import { updateUserPreferences } from "@/lib/auth/user.service";

import type {
  ProfileResponseDto,
  ProfileTotalsDto,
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
  const totals: ProfileTotalsDto = {
    workouts: 0,
    validSets: 0,
    prs: 0,
  };

  return { user, totals };
}

export async function updateProfilePreferences(
  userId: string,
  payload: UpdateUserPreferencesPayloadDto,
): Promise<UpdateProfilePreferencesResponseDto> {
  const preferences = await updateUserPreferences(userId, payload);

  return { preferences };
}
