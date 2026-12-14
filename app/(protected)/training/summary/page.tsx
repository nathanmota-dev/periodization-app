import { redirect } from "next/navigation";

import { AppShell } from "@/app/components/app-shell";
import { loadProtected } from "@/app/protected-data";
import { getWorkoutSession } from "@/lib/workouts/workout-sessions.service";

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

  const data = await loadProtected(getWorkoutSession(sessionId), {
    notFoundOn404: true,
  });

  if (data.session.status === "in_progress") {
    redirect("/training");
  }

  return (
    <AppShell active="training">
      <TrainingSummaryClient key={data.session.id} session={data.session} />
    </AppShell>
  );
}
