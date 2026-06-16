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

export const setTypeUi: Record<WorkoutSetType, SetTypeUi> = {
  warm_up: {
    label: "Warm-up",
    shortLabel: "W",
    badgeClassName: "bg-[#2f3036] text-[#d3d7df]",
  },
  feeder: {
    label: "Feeder",
    shortLabel: "F",
    badgeClassName:
      "border border-[#1f4c91] bg-[#0f2a52] text-[#62a2ff]",
  },
  top_set: {
    label: "Top set",
    shortLabel: "T",
    badgeClassName:
      "border border-[#62318c] bg-[#35124c] text-[#d782ff]",
  },
  back_off: {
    label: "Back-off",
    shortLabel: "B",
    badgeClassName:
      "border border-[#6d3cab] bg-[#2b185c] text-[#c084fc]",
  },
  normal: {
    label: "Normal",
    shortLabel: "N",
    badgeClassName:
      "border border-[#0d664f] bg-[#063528] text-[#31c48d]",
  },
  drop_set: {
    label: "Drop set",
    shortLabel: "D",
    badgeClassName:
      "border border-[#7c2d12] bg-[#34140a] text-[#fb923c]",
  },
  rest_pause: {
    label: "Rest-pause",
    shortLabel: "RP",
    badgeClassName:
      "border border-[#9d174d] bg-[#4a0e27] text-[#f472b6]",
  },
  failure: {
    label: "Falha",
    shortLabel: "X",
    badgeClassName:
      "border border-[#9f1239] bg-[#3f0d1f] text-[#fb7185]",
  },
  partial: {
    label: "Partial",
    shortLabel: "P",
    badgeClassName:
      "border border-[#4b5563] bg-[#111827] text-[#cbd5e1]",
  },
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
    })}t`;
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
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function formatPrValue(pr: PersonalRecordDto) {
  switch (pr.type) {
    case "load":
      return `${formatLoadKg(pr.loadKg ?? 0)} x ${pr.reps ?? 0}`;
    case "reps":
      return `${pr.reps ?? 0} reps com ${formatLoadKg(pr.loadKg ?? 0)}`;
    case "volume":
      return formatCompactVolumeKg(pr.volumeKg ?? 0);
    case "estimated_1rm":
      return formatLoadKg(pr.estimatedOneRmKg ?? 0);
  }
}

export function formatPrType(pr: PersonalRecordDto) {
  switch (pr.type) {
    case "load":
      return "Carga";
    case "reps":
      return "Repeticoes";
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
    return "Sem historico";
  }

  const setType = setTypeUi[previousPerformance.setType];

  return `${formatLoadKg(previousPerformance.loadKg)} x ${
    previousPerformance.reps
  } • ${setType.label}`;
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
