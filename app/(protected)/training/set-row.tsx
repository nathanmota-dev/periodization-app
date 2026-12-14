"use client";

import { Check } from "lucide-react";
import { useState } from "react";

import { SetTypeBadge } from "@/app/components/set-type";
import { cn } from "@/app/components/ui";
import { formatDecimal, parseDecimal } from "@/app/workout-ui";
import type { WorkoutSetDto } from "@/lib/workouts/dtos";

import { MAX_LOAD_KG, MAX_REPS } from "./set-composer";

export type SetPatch = Partial<
  Pick<WorkoutSetDto, "type" | "loadKg" | "reps" | "completed">
>;

type NumericKey = "loadKg" | "reps";

/** An empty or invalid field keeps the saved value. */
function readField(key: NumericKey, draft: string | null) {
  const value = draft === null ? null : parseDecimal(draft);

  if (value === null) {
    return null;
  }

  if (key === "reps") {
    return value <= MAX_REPS ? Math.round(value) : null;
  }

  return value <= MAX_LOAD_KG ? value : null;
}

function NumberField({
  draft,
  label,
  onChange,
  onCommit,
  saved,
  unit,
}: {
  draft: string | null;
  label: string;
  onChange: (value: string) => void;
  onCommit: () => void;
  saved: number;
  unit: string;
}) {
  return (
    <label className="relative block min-w-0">
      <span className="sr-only">{label}</span>
      <input
        autoComplete="off"
        className="type-figure h-12 w-full min-w-0 rounded-xl bg-black/25 pr-9 pl-3 text-right text-xl tabular-nums outline-none focus:bg-black/45 focus:ring-2 focus:ring-chalk/70"
        enterKeyHint="done"
        inputMode={unit === "kg" ? "decimal" : "numeric"}
        onBlur={onCommit}
        onChange={(event) => onChange(event.target.value)}
        onFocus={(event) => event.target.select()}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.currentTarget.blur();
          }
        }}
        value={draft ?? formatDecimal(saved)}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-xs font-semibold text-chalk-3"
      >
        {unit}
      </span>
    </label>
  );
}

export function SetRow({
  index,
  onOpen,
  onPatch,
  set,
}: {
  index: number;
  onOpen: () => void;
  onPatch: (patch: SetPatch) => void;
  set: WorkoutSetDto;
}) {
  const [drafts, setDrafts] = useState<Record<NumericKey, string | null>>({
    loadKg: null,
    reps: null,
  });

  function commit(key: NumericKey) {
    const value = readField(key, drafts[key]);

    setDrafts((current) => ({ ...current, [key]: null }));

    if (value !== null && value !== set[key]) {
      onPatch({ [key]: value });
    }
  }

  return (
    <li
      className={cn(
        "grid grid-cols-[48px_minmax(0,1.15fr)_minmax(0,1fr)_56px] items-center gap-2 rounded-tile p-2 transition-colors duration-200",
        set.completed ? "bg-plate-soft" : "bg-surface-2",
      )}
    >
      <button
        aria-label={`Série ${index + 1}: mudar tipo ou remover`}
        className="grid h-12 place-items-center rounded-xl transition active:scale-95"
        onClick={onOpen}
        type="button"
      >
        <SetTypeBadge type={set.type} />
      </button>
      <NumberField
        draft={drafts.loadKg}
        label={`Carga da série ${index + 1}`}
        onChange={(loadKg) => setDrafts((current) => ({ ...current, loadKg }))}
        onCommit={() => commit("loadKg")}
        saved={set.loadKg}
        unit="kg"
      />
      <NumberField
        draft={drafts.reps}
        label={`Repetições da série ${index + 1}`}
        onChange={(reps) => setDrafts((current) => ({ ...current, reps }))}
        onCommit={() => commit("reps")}
        saved={set.reps}
        unit="rep"
      />
      <button
        aria-label={
          set.completed
            ? `Desmarcar série ${index + 1}`
            : `Concluir série ${index + 1}`
        }
        aria-pressed={set.completed}
        className={cn(
          "ml-auto grid size-12 place-items-center rounded-full transition active:scale-90",
          set.completed
            ? "check-pop bg-plate text-plate-ink"
            : "text-chalk-3 ring-2 ring-chalk-3/50 ring-inset hover:text-chalk hover:ring-chalk-3",
        )}
        onClick={() => onPatch({ completed: !set.completed })}
        type="button"
      >
        <Check aria-hidden="true" className="size-6" strokeWidth={3} />
      </button>
    </li>
  );
}
