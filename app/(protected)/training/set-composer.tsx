"use client";

import { Check, Minus, Plus, Repeat2 } from "lucide-react";

import { LoadedBar } from "@/app/components/plate";
import { buttonClass, Card, chipClass } from "@/app/components/ui";
import { BARBELL_KG, usesBarbell } from "@/app/plates";
import {
  formatDecimal,
  parseDecimal,
  workoutSetTypeOptions,
  type WorkoutSetType,
} from "@/app/workout-ui";

export type SetDraft = {
  loadKg: string;
  reps: string;
  type: WorkoutSetType;
};

export const MAX_LOAD_KG = 1000;
export const MAX_REPS = 200;

/** Returns the values ready for the API, or null while the draft is incomplete. */
export function parseSetDraft(draft: SetDraft) {
  const loadKg = parseDecimal(draft.loadKg);
  const reps = parseDecimal(draft.reps);

  if (
    loadKg === null ||
    reps === null ||
    loadKg > MAX_LOAD_KG ||
    Math.round(reps) < 1 ||
    reps > MAX_REPS
  ) {
    return null;
  }

  return { type: draft.type, loadKg, reps: Math.round(reps) };
}

function Stepper({
  inputMode,
  label,
  onChange,
  step,
  value,
}: {
  inputMode: "decimal" | "numeric";
  label: string;
  onChange: (value: string) => void;
  step: number;
  value: string;
}) {
  function move(direction: -1 | 1) {
    const next = Math.max(0, (parseDecimal(value) ?? 0) + step * direction);

    onChange(formatDecimal(next));
  }

  return (
    <div className="min-w-0 rounded-tile bg-surface-2 p-2">
      <label className="block">
        <span className="block pt-1 text-center text-[13px] font-medium text-chalk-3">
          {label}
        </span>
        <input
          autoComplete="off"
          className="type-figure h-16 w-full rounded-xl bg-transparent text-center text-[2.5rem] tabular-nums outline-none placeholder:text-chalk-3/50 focus:bg-surface-3"
          enterKeyHint="done"
          inputMode={inputMode}
          onChange={(event) => onChange(event.target.value)}
          onFocus={(event) => event.target.select()}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.currentTarget.blur();
            }
          }}
          placeholder="0"
          value={value}
        />
      </label>
      <div className="grid grid-cols-2 gap-2">
        {([-1, 1] as const).map((direction) => (
          <button
            aria-label={`${direction < 0 ? "Diminuir" : "Aumentar"} ${label.toLowerCase()} em ${formatDecimal(step)}`}
            className="grid h-12 place-items-center rounded-xl bg-surface-3 transition hover:brightness-125 active:scale-[0.97]"
            key={direction}
            onClick={() => move(direction)}
            type="button"
          >
            {direction < 0 ? (
              <Minus className="size-5" />
            ) : (
              <Plus className="size-5" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

export function SetComposer({
  canRepeat,
  draft,
  equipment,
  isAdding,
  onAdd,
  onChange,
  onRepeat,
}: {
  canRepeat: boolean;
  draft: SetDraft;
  equipment: string;
  isAdding: boolean;
  onAdd: (completed: boolean) => void;
  onChange: (draft: SetDraft) => void;
  onRepeat: () => void;
}) {
  const parsed = parseSetDraft(draft);

  return (
    <Card className="p-4 sm:p-5">
      <h3 className="px-1 font-bold">Próxima série</h3>

      <div
        aria-label="Tipo de série"
        className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 sm:-mx-5 sm:px-5"
        role="group"
      >
        {workoutSetTypeOptions.map((option) => (
          <button
            aria-pressed={draft.type === option.value}
            className={chipClass(draft.type === option.value)}
            key={option.value}
            onClick={(event) => {
              onChange({ ...draft, type: option.value });
              event.currentTarget.scrollIntoView({
                behavior: "smooth",
                block: "nearest",
                inline: "center",
              });
            }}
            type="button"
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <Stepper
          inputMode="decimal"
          label="Carga (kg)"
          onChange={(loadKg) => onChange({ ...draft, loadKg })}
          step={2.5}
          value={draft.loadKg}
        />
        <Stepper
          inputMode="numeric"
          label="Repetições"
          onChange={(reps) => onChange({ ...draft, reps })}
          step={1}
          value={draft.reps}
        />
      </div>

      {usesBarbell(equipment) ? (
        <LoadedBar
          className="mt-4 px-1"
          loadKg={Math.min(parseDecimal(draft.loadKg) ?? BARBELL_KG, 500)}
        />
      ) : null}

      <button
        className={buttonClass({
          className: "mt-4 w-full max-lg:hidden",
          size: "lg",
        })}
        disabled={!parsed || isAdding}
        onClick={() => onAdd(true)}
        type="button"
      >
        <Check strokeWidth={2.5} />
        Concluir série
      </button>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          className={buttonClass({ className: "px-3!", variant: "secondary" })}
          disabled={!parsed || isAdding}
          onClick={() => onAdd(false)}
          type="button"
        >
          <Plus strokeWidth={1.75} />
          Deixar pronta
        </button>
        <button
          className={buttonClass({ className: "px-3!", variant: "secondary" })}
          disabled={!canRepeat || isAdding}
          onClick={onRepeat}
          type="button"
        >
          <Repeat2 strokeWidth={1.75} />
          Repetir última
        </button>
      </div>
    </Card>
  );
}
