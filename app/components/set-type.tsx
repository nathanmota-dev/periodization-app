import {
  setTypeUi,
  workoutSetTypeOptions,
  type WorkoutSetType,
} from "@/app/workout-ui";

import { cn } from "./ui";

export function SetTypeBadge({
  className,
  type,
}: {
  className?: string;
  type: WorkoutSetType;
}) {
  const { badgeClassName, label, shortLabel } = setTypeUi[type];

  return (
    <span
      className={cn(
        "inline-grid h-9 min-w-9 place-items-center rounded-full px-1.5 text-[13px] font-bold",
        badgeClassName,
        className,
      )}
      title={label}
    >
      <span aria-hidden="true">{shortLabel}</span>
      <span className="sr-only">{label}</span>
    </span>
  );
}

export function SetTypeGrid({
  disabled,
  onChange,
  value,
}: {
  disabled?: boolean;
  onChange: (type: WorkoutSetType) => void;
  value: WorkoutSetType;
}) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {workoutSetTypeOptions.map((option) => (
        <button
          aria-pressed={option.value === value}
          className={cn(
            "flex min-h-[76px] flex-col items-start justify-between rounded-tile p-3 text-left text-sm font-semibold transition-colors disabled:opacity-50",
            option.value === value
              ? "bg-chalk text-bg"
              : "bg-surface-2 text-chalk hover:bg-surface-3",
          )}
          disabled={disabled}
          key={option.value}
          onClick={() => onChange(option.value)}
          type="button"
        >
          <span className="text-xs opacity-60">
            {setTypeUi[option.value].shortLabel}
          </span>
          {option.label}
        </button>
      ))}
    </div>
  );
}
