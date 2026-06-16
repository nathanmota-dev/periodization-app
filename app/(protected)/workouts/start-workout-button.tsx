"use client";

import { useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import { parseApiResponse, type ParsedApiError } from "@/app/client-api";

type StartWorkoutButtonProps = {
  templateId: string;
  className: string;
  children: ReactNode;
};

export function StartWorkoutButton({
  templateId,
  className,
  children,
}: StartWorkoutButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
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
        router.push("/training");
      } catch (startError) {
        const parsedError = startError as ParsedApiError;

        if (parsedError.code === "WORKOUT_SESSION_ALREADY_IN_PROGRESS") {
          router.push("/training");
          return;
        }

        setError(parsedError.message);
      }
    });
  }

  return (
    <div>
      <button
        className={className}
        disabled={isPending}
        onClick={handleStart}
        type="button"
      >
        {isPending ? "Abrindo..." : children}
      </button>
      {error ? (
        <p className="mt-2 text-center text-xs font-semibold text-[#ff9aa5]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
