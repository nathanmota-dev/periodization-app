"use client";

import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { cn } from "@/app/components/ui";

type ExerciseFavoriteButtonProps = {
  exerciseId: string;
  exerciseName: string;
  isFavorite: boolean;
};

export function ExerciseFavoriteButton({
  exerciseId,
  exerciseName,
  isFavorite,
}: ExerciseFavoriteButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [optimisticFavorite, setOptimisticFavorite] = useState(isFavorite);

  function handleToggle() {
    if (isPending) {
      return;
    }

    const nextFavorite = !optimisticFavorite;

    setOptimisticFavorite(nextFavorite);

    startTransition(async () => {
      const response = await fetch(`/api/exercises/${exerciseId}/favorite`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          favorite: nextFavorite,
        }),
      });

      if (!response.ok) {
        setOptimisticFavorite(!nextFavorite);
        return;
      }

      router.refresh();
    });
  }

  return (
    <button
      aria-label={
        optimisticFavorite
          ? `Remover ${exerciseName} dos favoritos`
          : `Favoritar ${exerciseName}`
      }
      aria-pressed={optimisticFavorite}
      className={cn(
        "grid size-12 shrink-0 place-items-center rounded-full transition hover:bg-surface-3 active:scale-90",
        optimisticFavorite ? "text-chalk" : "text-chalk-3",
      )}
      disabled={isPending}
      onClick={handleToggle}
      type="button"
    >
      <Heart
        className={cn("size-5", optimisticFavorite && "fill-current")}
        strokeWidth={1.75}
      />
    </button>
  );
}
