"use client";

import { useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import { rememberActiveWorkout } from "@/app/active-workout";
import { ConfirmDialog } from "@/app/components/dialog";
import { Notice } from "@/app/components/ui";
import {
  parseApiResponse,
  toUserMessage,
  type ParsedApiError,
} from "@/app/client-api";

type StartWorkoutButtonProps = {
  templateId: string;
  className: string;
  containerClassName?: string;
  children: ReactNode;
};

export function StartWorkoutButton({
  templateId,
  className,
  containerClassName = "min-w-0 flex-1",
  children,
}: StartWorkoutButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [hasActiveSession, setHasActiveSession] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleStart() {
    if (isPending) {
      return;
    }

    setError(null);

    startTransition(async () => {
      try {
        const response = await fetch("/api/workout-sessions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            templateId,
          }),
        });

        await parseApiResponse(response);
        rememberActiveWorkout(true);
        router.push("/training");
      } catch (startError) {
        const parsedError = startError as ParsedApiError;

        if (parsedError.code === "WORKOUT_SESSION_ALREADY_IN_PROGRESS") {
          rememberActiveWorkout(true);
          setHasActiveSession(true);
          return;
        }

        setError(toUserMessage(parsedError));
      }
    });
  }

  return (
    <div className={containerClassName}>
      <button
        className={className}
        disabled={isPending}
        onClick={handleStart}
        type="button"
      >
        {isPending ? "Abrindo treino..." : children}
      </button>
      {error ? <Notice className="mt-2">{error}</Notice> : null}
      <ConfirmDialog
        confirmLabel="Retomar treino"
        onClose={() => setHasActiveSession(false)}
        onConfirm={() => router.push("/training")}
        open={hasActiveSession}
        title="Você já tem um treino aberto"
        tone="primary"
      >
        Finalize ou cancele o treino em andamento antes de iniciar outro.
      </ConfirmDialog>
    </div>
  );
}
