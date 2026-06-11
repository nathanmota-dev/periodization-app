import { NextResponse } from "next/server";

import { handleApiError } from "@/lib/api/errors";
import { getMe } from "@/lib/auth/auth.service";

export const runtime = "nodejs";

export async function GET() {
  try {
    return NextResponse.json(await getMe());
  } catch (error) {
    return handleApiError(error, "GET /api/auth/me");
  }
}
