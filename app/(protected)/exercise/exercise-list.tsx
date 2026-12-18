"use client";

import Link from "next/link";

import { MuscleThumb } from "@/app/components/body-map";
import { displayTerm } from "@/app/plates";
import type { ListExercisesResponseDto } from "@/lib/exercises/dtos";

import { ExerciseFavoriteButton } from "./exercise-favorite-button";

/**
 * Client component on purpose: the library has hundreds of exercises, and
 * sending only the data is much lighter than sending each drawing ready-made.
 */
export function ExerciseList({
  exercises,
}: {
  exercises: ListExercisesResponseDto["exercises"];
}) {
  return (
    <ul className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3">
      {exercises.map((exercise) => (
        <li
          className="flex items-center rounded-card bg-surface pr-2 transition-colors hover:bg-surface-2"
          key={exercise.id}
        >
          <Link
            className="flex min-w-0 flex-1 items-center gap-4 rounded-card p-3"
            href={`/progress/${exercise.id}`}
          >
            <MuscleThumb muscleGroup={exercise.muscleGroup} />
            <div className="min-w-0">
              <h2 className="line-clamp-2 leading-snug font-bold">
                {exercise.name}
              </h2>
              <p className="mt-0.5 truncate text-[13px] text-chalk-3">
                {displayTerm(exercise.muscleGroup)},{" "}
                {displayTerm(exercise.equipment).toLowerCase()}
                {exercise.source === "custom" ? ", criado por você" : ""}
              </p>
            </div>
          </Link>
          <ExerciseFavoriteButton
            exerciseId={exercise.id}
            exerciseName={exercise.name}
            isFavorite={exercise.isFavorite}
            key={`${exercise.id}-${exercise.isFavorite ? "fav" : "plain"}`}
          />
        </li>
      ))}
    </ul>
  );
}
