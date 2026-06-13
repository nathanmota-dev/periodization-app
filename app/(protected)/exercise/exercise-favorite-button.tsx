"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { AppIcon, cn } from "@/app/components/mobile-ui";

type ExerciseFavoriteButtonProps = {
  exerciseId: string;
  isFavorite: boolean;
};

export function ExerciseFavoriteButton({
  exerciseId,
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
      aria-label={`${
        optimisticFavorite ? "Remover" : "Adicionar"
      } favorito`}
      aria-pressed={optimisticFavorite}
      className={cn(
        "grid h-9 w-9 shrink-0 place-items-center transition-opacity",
        optimisticFavorite ? "text-[#2f7bff]" : "text-[#3a3d46]",
        isPending && "opacity-60",
      )}
      disabled={isPending}
      onClick={handleToggle}
      type="button"
    >
      <AppIcon
        className="h-5 w-5"
        name={optimisticFavorite ? "heartFilled" : "heart"}
      />
    </button>
  );
}
