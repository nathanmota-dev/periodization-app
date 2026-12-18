import { Heart, Search } from "lucide-react";
import Link from "next/link";

import { AppShell } from "@/app/components/app-shell";
import { MuscleThumb } from "@/app/components/body-map";
import {
  FilterArea,
  FilterChip,
  FilterForm,
  FilterLink,
  FilterResults,
} from "@/app/components/filters";
import {
  buttonClass,
  EmptyState,
  fieldClass,
  PageHeader,
} from "@/app/components/ui";
import { displayTerm } from "@/app/plates";
import { loadProtected } from "@/app/protected-data";
import { listExercises } from "@/lib/exercises/exercises.service";

import { ExerciseList } from "./exercise-list";
import { ExerciseResultsSkeleton } from "./results-skeleton";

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

export default async function Exercise({
  searchParams,
}: {
  searchParams: ExercisePageSearchParams;
}) {
  const resolvedSearchParams = await searchParams;
  const q = queryValue(resolvedSearchParams.q)?.trim() || undefined;
  const muscleGroup =
    queryValue(resolvedSearchParams.muscleGroup)?.trim() || undefined;
  const favorite = queryValue(resolvedSearchParams.favorite) === "true";
  const data = await loadProtected(
    listExercises({ q, muscleGroup, favorite: favorite || undefined }),
  );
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

      <FilterArea>
        <FilterForm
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
        </FilterForm>

        <nav
          aria-label="Filtrar por músculo"
          className="no-scrollbar -mx-5 mt-5 flex gap-2 overflow-x-auto px-5 lg:mx-0 lg:flex-wrap lg:px-0"
        >
          <FilterChip
            active={!muscleGroup && !favorite}
            href={exerciseHref({ q })}
            params={{ favorite: null, muscleGroup: null }}
          >
            Todos
          </FilterChip>
          <FilterChip
            active={favorite}
            className="aria-[current=true]:[&_svg]:fill-current"
            href={exerciseHref({
              q,
              muscleGroup,
              favorite: !favorite || undefined,
            })}
            params={{ favorite: "true" }}
          >
            <Heart aria-hidden="true" className="size-4" strokeWidth={2} />
            Favoritos
          </FilterChip>
          {muscleGroups.map((group) => (
            <FilterChip
              active={muscleGroup === group}
              className="pl-1.5"
              href={exerciseHref({
                q,
                muscleGroup: muscleGroup === group ? undefined : group,
                favorite: favorite || undefined,
              })}
              key={group}
              params={{ muscleGroup: group }}
            >
              <MuscleThumb
                className="size-7! rounded-full! bg-surface-3!"
                muscleGroup={group}
              />
              {displayTerm(group)}
            </FilterChip>
          ))}
        </nav>

        <FilterResults skeleton={<ExerciseResultsSkeleton />}>
          {count > 0 ? (
            <>
              <p className="mt-6 text-sm font-medium text-chalk-3">
                {count} {count === 1 ? "exercício" : "exercícios"}
              </p>
              <ExerciseList exercises={data.exercises} />
            </>
          ) : (
            <EmptyState
              action={
                hasFilters ? (
                  <FilterLink
                    className={buttonClass({ variant: "secondary" })}
                    href="/exercise"
                  >
                    Limpar filtros
                  </FilterLink>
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
        </FilterResults>
      </FilterArea>
    </AppShell>
  );
}
