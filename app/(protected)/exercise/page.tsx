import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { AppIcon, cn, MobileShell, SurfaceCard } from "@/app/components/mobile-ui";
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
  const filterChips = [
    {
      label: "Todos",
      href: exerciseHref({
        q,
      }),
      active: !muscleGroup && !favorite,
    },
    {
      label: "Favoritos",
      href: exerciseHref({
        q,
        muscleGroup,
        favorite: !favorite || undefined,
      }),
      active: favorite,
    },
    ...data.filters.muscleGroups.map((filterMuscleGroup) => ({
      label: filterMuscleGroup,
      href: exerciseHref({
        q,
        muscleGroup:
          muscleGroup === filterMuscleGroup ? undefined : filterMuscleGroup,
        favorite: favorite || undefined,
      }),
      active: muscleGroup === filterMuscleGroup,
    })),
  ];

  return (
    <MobileShell activeNav="exercise">
      <div className="px-4 pb-28 pt-5 lg:mx-auto lg:max-w-[1180px] lg:px-10 lg:pb-12 lg:pt-10">
        <header className="lg:flex lg:items-end lg:justify-between">
        <div>
        <h1 className="text-[24px] font-black leading-7 tracking-[-0.06em] lg:text-[30px]">
          Exercícios
        </h1>
        <p className="mt-1 hidden text-sm text-[#aeb6c7] lg:block">
          Encontre um movimento e acompanhe sua evolução.
        </p>
        </div>
        <span className="hidden rounded-full border border-[#2a2c33] bg-[#11141b] px-3 py-1.5 text-xs font-black uppercase tracking-wide text-[#8f98aa] lg:inline-flex">
          {data.exercises.length} encontrados
        </span>
        </header>

        <form action="/exercise" className="mt-5 flex gap-2">
          {muscleGroup ? (
            <input name="muscleGroup" type="hidden" value={muscleGroup} />
          ) : null}
          {favorite ? (
            <input name="favorite" type="hidden" value="true" />
          ) : null}
          <div className="flex h-12 flex-1 items-center gap-3 rounded-md bg-[#191a1f] px-3 text-[#aeb6c7]">
            <AppIcon className="h-5 w-5" name="search" />
            <input
              className="w-full bg-transparent text-[15px] text-white outline-none placeholder:text-[#aeb6c7]"
              defaultValue={q}
              name="q"
              placeholder="Buscar exercício..."
              type="search"
            />
          </div>
          <button
            className="rounded-md bg-[#24262d] px-4 text-[13px] font-black uppercase text-[#b8bfce]"
            type="submit"
          >
            Buscar
          </button>
        </form>

        <div className="mt-4 flex flex-wrap gap-2">
          {filterChips.map((filter) => (
            <Link
              className={cn(
                "h-9 rounded-full px-5 text-[14px] font-black",
                filter.active
                  ? "bg-white text-[#07080b]"
                  : "bg-[#24262d] text-[#b8bfce]",
              )}
              href={filter.href}
              key={filter.label}
              style={filter.active ? { color: "#07080b" } : undefined}
            >
              {filter.label}
            </Link>
          ))}
        </div>

        <section className="mt-5 space-y-4 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0 xl:grid-cols-3">
          {data.exercises.length > 0 ? (
            data.exercises.map((exercise) => (
              <div className="flex items-center gap-3 lg:rounded-xl lg:border lg:border-[#282a31] lg:bg-[#101116] lg:px-4 lg:py-3" key={exercise.id}>
                <Link
                  className="flex min-w-0 flex-1 items-center gap-4"
                  href={`/progress/${exercise.id}`}
                >
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded bg-[#24262d] text-[#b8bfce]">
                    <AppIcon className="h-6 w-6" name="dumbbell" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h2 className="truncate text-[17px] font-black leading-5 tracking-[-0.03em]">
                        {exercise.name}
                      </h2>
                      {exercise.source === "custom" ? (
                        <span className="rounded bg-[#173a2f] px-1.5 py-0.5 text-[10px] font-black uppercase text-[#66e4b0]">
                          Custom
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-1 flex min-w-0 items-center gap-2 text-[12px] text-[#aeb6c7]">
                      <span className="truncate">{exercise.muscleGroup}</span>
                      <span className="text-[#555966]">•</span>
                      <span className="rounded bg-[#2a2c33] px-1.5 py-0.5 text-[10px] font-black uppercase text-[#b8bfce]">
                        {exercise.equipment}
                      </span>
                    </div>
                  </div>
                </Link>

                <ExerciseFavoriteButton
                  exerciseId={exercise.id}
                  isFavorite={exercise.isFavorite}
                  key={`${exercise.id}-${exercise.isFavorite ? "fav" : "plain"}`}
                />
              </div>
            ))
          ) : (
            <SurfaceCard className="px-4 py-5">
              <h2 className="text-[17px] font-black">Nenhum exercício encontrado</h2>
              <p className="mt-2 text-sm text-[#aeb6c7]">
                Ajuste a busca ou os filtros para ver outros exercícios.
              </p>
            </SurfaceCard>
          )}
        </section>
      </div>
    </MobileShell>
  );
}
