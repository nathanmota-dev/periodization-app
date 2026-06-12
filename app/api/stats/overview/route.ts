import { NextResponse } from "next/server";

import { handleApiError, parseDto } from "@/lib/api/errors";
import { getStatsOverview } from "@/lib/dashboard/dashboard-statistics.service";
import { statsOverviewQuerySchema } from "@/lib/dashboard/dtos";

export const runtime = "nodejs";

function queryValue(searchParams: URLSearchParams, key: string) {
  return searchParams.get(key) ?? undefined;
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const query = parseDto(statsOverviewQuerySchema, {
      period: queryValue(url.searchParams, "period"),
    });

    return NextResponse.json(await getStatsOverview(query));
  } catch (error) {
    return handleApiError(error, "GET /api/stats/overview");
  }
}
