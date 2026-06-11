import { NextResponse } from "next/server";

import { handleApiError } from "@/lib/api/errors";
import { getProfile } from "@/lib/profile/profile.service";

export const runtime = "nodejs";

export async function GET() {
  try {
    return NextResponse.json(await getProfile());
  } catch (error) {
    return handleApiError(error, "GET /api/profile");
  }
}
