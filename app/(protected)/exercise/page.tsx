import { Heart, Search } from "lucide-react";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { AppShell } from "@/app/components/app-shell";
import { MuscleThumb } from "@/app/components/body-map";
import {
  buttonClass,
  chipClass,
  EmptyState,
  fieldClass,
  PageHeader,
} from "@/app/components/ui";
import { displayTerm } from "@/app/plates";
import {
  listExercisesResponseSchema,
  type ListExercisesResponseDto,
} from "@/lib/exercises/dtos";

import { ExerciseFavoriteButton } from "./exercise-favorite-button";

type ExercisePageSearchParams = Promise<{
  q?: string | string[];
  muscleGroup?: string | string[];
  favorite?: string | string[];
}>;

function queryValue(value?: string | string[]) {
  if (Array.isArray(value)) {
    return value[0];
  }

  return value;
}

function exerciseHref(query: {
  q?: string;
  muscleGroup?: string;
  favorite?: boolean;
}) {
  const searchParams = new URLSearchParams();

  if (query.q) {
    searchParams.set("q", query.q);
  }

  if (query.muscleGroup) {
    searchParams.set("muscleGroup", query.muscleGroup);
  }

  if (query.favorite) {
    searchParams.set("favorite", "true");
  }

  const queryString = searchParams.toString();

  return queryString ? `/exercise?${queryString}` : "/exercise";
}

async function exerciseApiUrl(query: {
  q?: string;
  muscleGroup?: string;
  favorite?: boolean;
}) {
  const requestHeaders = await headers();
  const host =
    requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto") ?? "http";
  const origin = host ? `${protocol}://${host}` : "http://localhost:3000";
  const url = new URL("/api/exercises", origin);

  if (query.q) {
    url.searchParams.set("q", query.q);
  }

  if (query.muscleGroup) {
    url.searchParams.set("muscleGroup", query.muscleGroup);
  }

  if (query.favorite) {
    url.searchParams.set("favorite", "true");
  }

  return {
    cookie: requestHeaders.get("cookie"),
    url: url.toString(),
  };
}

async function getExercisesFromApi(query: {
  q?: string;
  muscleGroup?: string;
  favorite?: boolean;
}): Promise<ListExercisesResponseDto> {
  const { cookie, url } = await exerciseApiUrl(query);
  const response = await fetch(url, {
    cache: "no-store",
    headers: cookie ? { cookie } : undefined,
  });

  if (response.status === 401) {
    redirect("/");
  }

  if (!response.ok) {
    throw new Error(`Failed to load exercises: ${response.status}`);
  }

  return listExercisesResponseSchema.parse(await response.json());
}

export default async function Exercise({
  searchParams,
}: {
  searchParams: ExercisePageSearchParams;
}) {
  const resolvedSearchParams = await searchParams;
  const q = queryValue(resolvedSearchParams.q)?.trim() || undefined;
  const muscleGroup = queryValue(resolvedSearchParams.muscleGroup) || undefined;
  const favorite = queryValue(resolvedSearchParams.favorite) === "true";
  const data = await getExercisesFromApi({
    q,
    muscleGroup,
    favorite: favorite || undefined,
  });
  // The chosen group comes first, so it never hides in the scrolled part.
  const muscleGroups = [...data.filters.muscleGroups].sort(
    (left, right) =>
      Number(right === muscleGroup) - Number(left === muscleGroup),
  );
  const hasFilters = Boolean(q || muscleGroup || favorite);
  const count = data.exercises.length;

  return (
    <AppShell active="exercise">
      <PageHeader title="Exercícios" />

      <form
        action="/exercise"
        className="relative mt-6 sm:max-w-[520px]"
        role="search"
      >
        {muscleGroup ? (
          <input name="muscleGroup" type="hidden" value={muscleGroup} />
        ) : null}
        {favorite ? <input name="favorite" type="hidden" value="true" /> : null}
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-chalk-3"
          strokeWidth={1.75}
        />
        <input
          aria-label="Buscar exercício"
          className={`${fieldClass} h-14! rounded-full! pr-28 pl-13`}
          defaultValue={q}
          enterKeyHint="search"
          key={q ?? ""}
          name="q"
          placeholder="Supino, agachamento, remada..."
          type="search"
        />
        <button
          className={buttonClass({
            className: "absolute top-1/2 right-2 -translate-y-1/2",
            size: "sm",
          })}
          type="submit"
        >
          Buscar
        </button>
      </form>

      <nav
        aria-label="Filtrar por músculo"
        className="no-scrollbar -mx-5 mt-5 flex gap-2 overflow-x-auto px-5 lg:mx-0 lg:flex-wrap lg:px-0"
      >
        <Link
          className={chipClass(!muscleGroup && !favorite)}
          href={exerciseHref({ q })}
        >
          Todos
        </Link>
        <Link
          aria-current={favorite ? "true" : undefined}
          className={chipClass(favorite)}
          href={exerciseHref({
            q,
            muscleGroup,
            favorite: !favorite || undefined,
          })}
        >
          <Heart
            aria-hidden="true"
            className={favorite ? "size-4 fill-current" : "size-4"}
            strokeWidth={2}
          />
          Favoritos
        </Link>
        {muscleGroups.map((group) => (
          <Link
            aria-current={muscleGroup === group ? "true" : undefined}
            className={chipClass(muscleGroup === group, "pl-1.5")}
            href={exerciseHref({
              q,
              muscleGroup: muscleGroup === group ? undefined : group,
              favorite: favorite || undefined,
            })}
            key={group}
          >
            <MuscleThumb
              className="size-7! rounded-full! bg-surface-3!"
              muscleGroup={group}
            />
            {displayTerm(group)}
          </Link>
        ))}
      </nav>

      {count > 0 ? (
        <>
          <p className="mt-6 text-sm font-medium text-chalk-3">
            {count} {count === 1 ? "exercício" : "exercícios"}
          </p>
          <ul className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3">
            {data.exercises.map((exercise) => (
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
                      {displayTerm(exercise.muscleGroup)}, {displayTerm(exercise.equipment).toLowerCase()}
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
        </>
      ) : (
        <EmptyState
          action={
            hasFilters ? (
              <Link
                className={buttonClass({ variant: "secondary" })}
                href="/exercise"
              >
                Limpar filtros
              </Link>
            ) : undefined
          }
          className="mt-6"
          title={
            favorite && !q && !muscleGroup
              ? "Nenhum favorito ainda"
              : "Nenhum exercício encontrado"
          }
        >
          {favorite && !q && !muscleGroup
            ? "Toque no coração de um exercício para encontrá-lo aqui."
            : "Tente outro nome ou remova um filtro."}
        </EmptyState>
      )}
    </AppShell>
  );
}
