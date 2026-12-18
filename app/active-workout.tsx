"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";

/**
 * Last known answer to "is there a workout in progress?". `loading.tsx` has no
 * data, and `/training` has a different layout for each answer.
 */
let hasActiveWorkout: boolean | null = null;

export function rememberActiveWorkout(active: boolean) {
  hasActiveWorkout = active;
}

/** Rendered by the pages that already know the answer. */
export function RememberActiveWorkout({ active }: { active: boolean }) {
  useEffect(() => {
    rememberActiveWorkout(active);
  }, [active]);

  return null;
}

const subscribe = () => () => {};

/** Shows `running` until a page says that there is no workout in progress. */
export function ActiveWorkoutSwitch({
  idle,
  running,
}: {
  idle: ReactNode;
  running: ReactNode;
}) {
  const active = useSyncExternalStore(
    subscribe,
    () => hasActiveWorkout,
    () => null,
  );

  return active === false ? idle : running;
}
