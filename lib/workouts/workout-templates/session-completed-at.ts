import type { WorkoutSessionRow } from "@/lib/db/schema";

export function sessionCompletedAt(session: WorkoutSessionRow) {
  return session.finishedAt ?? session.startedAt;
}
