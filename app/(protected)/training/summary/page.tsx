import { redirect } from "next/navigation";

import { MobileShell } from "@/app/components/mobile-ui";
import { fetchProtectedApi } from "@/app/internal-api";
import { workoutSessionResponseSchema } from "@/lib/workouts/dtos";

import { TrainingSummaryClient } from "./training-summary-client";

type TrainingSummaryPageSearchParams = Promise<{
  sessionId?: string | string[];
}>;

function queryValue(value?: string | string[]) {
  if (Array.isArray(value)) {
    return value[0];
  }

  return value;
}

export default async function TrainingSummary({
  searchParams,
}: {
  searchParams: TrainingSummaryPageSearchParams;
}) {
  const resolvedSearchParams = await searchParams;
  const sessionId = queryValue(resolvedSearchParams.sessionId);

  if (!sessionId) {
    redirect("/history");
  }

  const data = await fetchProtectedApi(
    `/api/workout-sessions/${sessionId}`,
    workoutSessionResponseSchema,
    { notFoundOn404: true },
  );

  if (data.session.status === "in_progress") {
    redirect("/training");
  }

  return (
    <MobileShell activeNav="workouts">
      <TrainingSummaryClient key={data.session.id} session={data.session} />
    </MobileShell>
  );
}
