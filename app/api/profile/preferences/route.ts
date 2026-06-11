import { NextResponse } from "next/server";

import {
  handleApiError,
  parseDto,
  parseJsonBody,
} from "@/lib/api/errors";
import { updateUserPreferencesSchema } from "@/lib/auth/dtos";
import {
  getAuthenticatedProfileUser,
  updateProfilePreferences,
} from "@/lib/profile/profile.service";

export const runtime = "nodejs";

export async function PATCH(request: Request) {
  try {
    const user = await getAuthenticatedProfileUser();
    const body = await parseJsonBody(request);
    const payload = parseDto(updateUserPreferencesSchema, body);

    return NextResponse.json(await updateProfilePreferences(user.id, payload));
  } catch (error) {
    return handleApiError(error, "PATCH /api/profile/preferences");
  }
}
