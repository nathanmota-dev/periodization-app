"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";

export type Rest = { endsAt: number; totalSeconds: number };

export function createRest(totalSeconds: number): Rest | null {
  return totalSeconds > 0
    ? { endsAt: Date.now() + totalSeconds * 1000, totalSeconds }
    : null;
}

function formatClock(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/** Counts from a fixed end time, so it stays right after the phone locks. */
export function RestTimer({
  onChange,
  rest,
}: {
  onChange: (rest: Rest | null) => void;
  rest: Rest;
}) {
  const [remaining, setRemaining] = useState(rest.totalSeconds);
  const isOver = remaining <= 0;

  useEffect(() => {
    const update = () =>
      setRemaining(Math.max(0, Math.ceil((rest.endsAt - Date.now()) / 1000)));
    const timer = window.setInterval(update, 250);

    update();

    return () => window.clearInterval(timer);
  }, [rest.endsAt]);

  useEffect(() => {
    if (!isOver) {
      return;
    }

    navigator.vibrate?.([120, 80, 120]);

    const timer = window.setTimeout(() => onChange(null), 6000);

    return () => window.clearTimeout(timer);
  }, [isOver, onChange]);

  return (
    <div className="relative isolate flex h-14 items-center gap-1 overflow-hidden rounded-full bg-surface-3 pr-1 pl-6 shadow-xl">
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 -z-10 bg-plate-soft transition-[width] duration-300 ease-linear"
        style={{
          width: `${Math.min(100, (remaining / rest.totalSeconds) * 100)}%`,
        }}
      />
      <p className="flex flex-1 items-baseline gap-2.5" role="timer">
        <span className="text-sm font-medium text-chalk-2">
          {isOver ? "Descanso feito" : "Descanso"}
        </span>
        {isOver ? null : (
          <span className="type-figure text-xl tabular-nums">
            {formatClock(remaining)}
          </span>
        )}
      </p>
      {isOver ? null : (
        <button
          aria-label="Aumentar descanso em 15 segundos"
          className="h-12 rounded-full px-4 text-sm font-bold transition hover:bg-white/10 active:scale-95"
          onClick={() =>
            onChange({
              endsAt: rest.endsAt + 15_000,
              totalSeconds: rest.totalSeconds + 15,
            })
          }
          type="button"
        >
          +15 s
        </button>
      )}
      <button
        aria-label="Fechar descanso"
        className="grid size-12 place-items-center rounded-full text-chalk-2 transition hover:bg-white/10 active:scale-95"
        onClick={() => onChange(null)}
        type="button"
      >
        <X className="size-5" />
      </button>
    </div>
  );
}
