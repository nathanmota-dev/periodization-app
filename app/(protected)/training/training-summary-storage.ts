import type { FinishWorkoutSessionResponseDto } from "@/lib/workouts/dtos";

export function finishedWorkoutStorageKey(sessionId: string) {
  return `finished-workout-session:${sessionId}`;
}

function getSessionStorage() {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export function storeFinishedWorkoutSummary(
  sessionId: string,
  value: FinishWorkoutSessionResponseDto,
) {
  const storage = getSessionStorage();

  if (!storage) {
    return;
  }

  try {
    storage.setItem(finishedWorkoutStorageKey(sessionId), JSON.stringify(value));
  } catch {
    // Storage is best-effort; the summary page can still render from the session API.
  }
}

export function loadFinishedWorkoutSummary(sessionId: string) {
  const storage = getSessionStorage();

  if (!storage) {
    return null;
  }

  const value = storage.getItem(finishedWorkoutStorageKey(sessionId));

  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value) as FinishWorkoutSessionResponseDto;
  } catch {
    return null;
  }
}
