import { TIME_ZONE } from "@/lib/dates";
import type {
  PersonalRecordDto,
  PreviousPerformanceDto,
  SessionExerciseDto,
  WorkoutSetDto,
} from "@/lib/workouts/dtos";

export type WorkoutSetType = WorkoutSetDto["type"];

type SetTypeUi = {
  label: string;
  shortLabel: string;
  badgeClassName: string;
};

/**
 * Tone says the role of the set, so hue stays free for the plate color:
 * filled is the main set, light is a working set, outlined does not count.
 */
const mainSet = "bg-plate text-plate-ink";
const workingSet = "bg-surface-3 text-chalk";
const lightSet = "text-chalk-2 ring-1 ring-inset ring-chalk-3/50";

export const setTypeUi: Record<WorkoutSetType, SetTypeUi> = {
  warm_up: { label: "Warm-up", shortLabel: "W", badgeClassName: lightSet },
  feeder: { label: "Feeder", shortLabel: "F", badgeClassName: lightSet },
  top_set: { label: "Top set", shortLabel: "T", badgeClassName: mainSet },
  back_off: { label: "Back-off", shortLabel: "B", badgeClassName: workingSet },
  normal: { label: "Normal", shortLabel: "N", badgeClassName: workingSet },
  drop_set: { label: "Drop set", shortLabel: "D", badgeClassName: workingSet },
  rest_pause: {
    label: "Rest-pause",
    shortLabel: "RP",
    badgeClassName: workingSet,
  },
  failure: { label: "Falha", shortLabel: "X", badgeClassName: workingSet },
  partial: { label: "Partial", shortLabel: "P", badgeClassName: lightSet },
};

export const workoutSetTypeOptions = Object.entries(setTypeUi).map(
  ([value, config]) => ({
    value: value as WorkoutSetType,
    label: config.label,
  }),
);

export function formatLoadKg(value: number) {
  return `${value.toLocaleString("pt-BR", {
    maximumFractionDigits: Number.isInteger(value) ? 0 : 2,
  })} kg`;
}

export function formatCompactVolumeKg(value: number) {
  if (value >= 1000) {
    return `${(value / 1000).toLocaleString("pt-BR", {
      maximumFractionDigits: 1,
    })} t`;
  }

  return formatLoadKg(value);
}

export function formatDurationClock(durationSeconds: number) {
  const totalSeconds = Math.max(0, Math.floor(durationSeconds));
  const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(
    2,
    "0",
  );
  const seconds = String(totalSeconds % 60).padStart(2, "0");

  return `${hours}:${minutes}:${seconds}`;
}

export function formatSessionDateTime(value: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: TIME_ZONE,
  }).format(new Date(value));
}

export function formatPrValue(pr: PersonalRecordDto) {
  switch (pr.type) {
    case "load":
      return `${formatLoadKg(pr.loadKg ?? 0)} × ${pr.reps ?? 0}`;
    case "reps":
      return `${pr.reps ?? 0} reps com ${formatLoadKg(pr.loadKg ?? 0)}`;
    case "volume":
      return formatCompactVolumeKg(pr.volumeKg ?? 0);
    case "estimated_1rm":
      return formatLoadKg(Math.round((pr.estimatedOneRmKg ?? 0) * 10) / 10);
  }
}

export function formatPrType(pr: PersonalRecordDto) {
  switch (pr.type) {
    case "load":
      return "Carga";
    case "reps":
      return "Repetições";
    case "volume":
      return "Volume";
    case "estimated_1rm":
      return "1RM estimado";
  }
}

export function formatPreviousPerformance(
  previousPerformance?: PreviousPerformanceDto,
) {
  if (!previousPerformance) {
    return "Sem histórico";
  }

  const setType = setTypeUi[previousPerformance.setType];

  return `${formatLoadKg(previousPerformance.loadKg)} × ${
    previousPerformance.reps
  }, ${setType.label}`;
}

export function countValidSets(sets: WorkoutSetDto[]) {
  return sets.filter((set) => set.completed && set.countsForVolume).length;
}

export function buildExerciseSummary(
  exercise: SessionExerciseDto,
  prCount: number,
) {
  return {
    sessionExerciseId: exercise.id,
    exerciseId: exercise.exerciseId,
    exerciseName: exercise.exerciseName,
    totalSets: exercise.sets.length,
    validSetCount: countValidSets(exercise.sets),
    prCount,
  };
}

export function validVolumeKg(sets: WorkoutSetDto[]) {
  return sets
    .filter((set) => set.completed && set.countsForVolume)
    .reduce((total, set) => total + set.loadKg * set.reps, 0);
}

/** Accepts "82,5" and "82.5". Returns null for empty, negative or invalid text. */
export function parseDecimal(value: string) {
  const text = value.trim().replace(",", ".");
  const parsed = Number(text);

  return text && Number.isFinite(parsed) && parsed >= 0
    ? Math.round(parsed * 100) / 100
    : null;
}

export function formatDecimal(value: number) {
  return String(Math.round(value * 100) / 100).replace(".", ",");
}
