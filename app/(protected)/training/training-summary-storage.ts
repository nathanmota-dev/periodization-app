import type { FinishWorkoutSessionResponseDto } from "@/lib/workouts/dtos";

export function finishedWorkoutStorageKey(sessionId: string) {
  return `finished-workout-session:${sessionId}`;
}

export function storeFinishedWorkoutSummary(
  sessionId: string,
  value: FinishWorkoutSessionResponseDto,
) {
  window.sessionStorage.setItem(
    finishedWorkoutStorageKey(sessionId),
    JSON.stringify(value),
  );
}

export function loadFinishedWorkoutSummary(sessionId: string) {
  const value = window.sessionStorage.getItem(finishedWorkoutStorageKey(sessionId));

  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value) as FinishWorkoutSessionResponseDto;
  } catch {
    return null;
  }
}
