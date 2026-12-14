"use client";

import { Copy, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { ConfirmDialog } from "@/app/components/dialog";
import { iconButtonClass, Notice } from "@/app/components/ui";
import { parseApiResponse, toUserMessage } from "@/app/client-api";

import type {
  DeleteWorkoutTemplateResponseDto,
  WorkoutTemplateResponseDto,
} from "@/lib/workouts/dtos";

type TemplateDetailActionsProps = {
  templateId: string;
  templateName: string;
};

export function TemplateDetailActions({
  templateId,
  templateName,
}: TemplateDetailActionsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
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
        setError(toUserMessage(duplicateError));
      }
    });
  }

  function handleDelete() {
    if (isPending) {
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
        setIsConfirmingDelete(false);
        setError(toUserMessage(deleteError));
      }
    });
  }

  return (
    <>
      <button
        aria-label="Duplicar treino"
        className={iconButtonClass()}
        disabled={isPending}
        onClick={handleDuplicate}
        title="Duplicar treino"
        type="button"
      >
        <Copy strokeWidth={1.75} />
      </button>
      <button
        aria-label="Excluir treino"
        className={iconButtonClass()}
        disabled={isPending}
        onClick={() => setIsConfirmingDelete(true)}
        title="Excluir treino"
        type="button"
      >
        <Trash2 strokeWidth={1.75} />
      </button>
      {error ? (
        <Notice className="fixed inset-x-5 top-5 z-50 mx-auto max-w-md shadow-2xl">
          {error}
        </Notice>
      ) : null}
      <ConfirmDialog
        confirmLabel={isPending ? "Excluindo..." : "Excluir treino"}
        isPending={isPending}
        onClose={() => setIsConfirmingDelete(false)}
        onConfirm={handleDelete}
        open={isConfirmingDelete}
        title={`Excluir ${templateName}?`}
      >
        O treino sai da sua lista. As sessões que você já fez continuam no
        histórico.
      </ConfirmDialog>
    </>
  );
}
