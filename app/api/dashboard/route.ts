import { NextResponse } from "next/server";

import { handleApiError } from "@/lib/api/errors";
import { getDashboard } from "@/lib/dashboard/dashboard-statistics.service";

export const runtime = "nodejs";

export async function GET() {
  try {
    return NextResponse.json(await getDashboard());
  } catch (error) {
    return handleApiError(error, "GET /api/dashboard");
  }
}
