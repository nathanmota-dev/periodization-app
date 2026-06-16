"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { parseApiResponse, type ParsedApiError } from "@/app/client-api";

import type {
  DeleteWorkoutTemplateResponseDto,
  WorkoutTemplateResponseDto,
} from "@/lib/workouts/dtos";

type TemplateDetailActionsProps = {
  templateId: string;
};

export function TemplateDetailActions({
  templateId,
}: TemplateDetailActionsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleDuplicate() {
    if (isPending) {
      return;
    }

    setError(null);

    startTransition(async () => {
      try {
        const response = await fetch(
          `/api/workout-templates/${templateId}/duplicate`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({}),
          },
        );
        const result =
          await parseApiResponse<WorkoutTemplateResponseDto>(response);

        router.push(`/workouts/${result.template.id}`);
      } catch (duplicateError) {
        setError((duplicateError as ParsedApiError).message);
      }
    });
  }

  function handleDelete() {
    if (isPending || !window.confirm("Excluir este template?")) {
      return;
    }

    setError(null);

    startTransition(async () => {
      try {
        const response = await fetch(`/api/workout-templates/${templateId}`, {
          method: "DELETE",
        });

        await parseApiResponse<DeleteWorkoutTemplateResponseDto>(response);
        router.push("/workouts");
        router.refresh();
      } catch (deleteError) {
        setError((deleteError as ParsedApiError).message);
      }
    });
  }

  return (
    <div className="mt-5">
      <div className="grid grid-cols-2 gap-3">
        <button
          className="flex h-11 items-center justify-center rounded border border-[#30323a] bg-[#111216] text-xs font-black uppercase text-[#b8bfce] disabled:opacity-60"
          disabled={isPending}
          onClick={handleDuplicate}
          type="button"
        >
          Duplicar
        </button>
        <button
          className="flex h-11 items-center justify-center rounded border border-[#5d2f35] bg-[#241115] text-xs font-black uppercase text-[#ff9aa5] disabled:opacity-60"
          disabled={isPending}
          onClick={handleDelete}
          type="button"
        >
          Excluir
        </button>
      </div>
      {error ? (
        <p className="mt-3 rounded border border-[#5d2f35] bg-[#241115] px-3 py-2 text-sm font-semibold text-[#ff9aa5]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
