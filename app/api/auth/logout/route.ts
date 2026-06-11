import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { handleApiError } from "@/lib/api/errors";
import {
  authCookieNames,
  logoutCurrentSession,
} from "@/lib/auth/auth.service";

export const runtime = "nodejs";

export async function POST() {
  try {
    const cookieStore = await cookies();
    const result = await logoutCurrentSession(cookieStore);
    const response = NextResponse.json(result);

    for (const name of authCookieNames) {
      response.cookies.delete(name);
    }

    return response;
  } catch (error) {
    return handleApiError(error, "POST /api/auth/logout");
  }
}
