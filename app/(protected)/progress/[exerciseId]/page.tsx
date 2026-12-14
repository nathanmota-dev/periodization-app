import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";

import { AppShell } from "@/app/components/app-shell";
import { MuscleThumb } from "@/app/components/body-map";
import { LineChart } from "@/app/components/charts";
import { SetTypeBadge } from "@/app/components/set-type";
import {
  Card,
  Figure,
  iconButtonClass,
  PrBadge,
  Segmented,
} from "@/app/components/ui";
import { displayTerm, musclePlate } from "@/app/plates";
import {
  formatCompactVolumeKg,
  formatLoadKg,
  setTypeUi,
} from "@/app/workout-ui";
import {
  exerciseProgressResponseSchema,
  type ExerciseProgressHistoryItemDto,
} from "@/lib/exercises/dtos";

type ProgressPageParams = Promise<{
  exerciseId: string;
}>;

type ProgressPageSearchParams = Promise<{
  metric?: string | string[];
}>;

function queryValue(value?: string | string[]) {
  if (Array.isArray(value)) {
    return value[0];
  }

  return value;
}

function metricHref(exerciseId: string, metric: "load" | "volume") {
  return `/progress/${exerciseId}?metric=${metric}`;
}

function HistoryItem({ item }: { item: ExerciseProgressHistoryItemDto }) {
  return (
    <li>
      <Link
        className="block rounded-card bg-surface p-4 transition-colors hover:bg-surface-2"
        href={`/history/${item.sessionId}`}
      >
        <div className="flex items-center gap-4">
          <SetTypeBadge className="h-11! min-w-11!" type={item.mainSetType} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="font-bold">{item.dateLabel}</h3>
              {item.isPr ? <PrBadge>PR</PrBadge> : null}
            </div>
            <p className="text-[13px] text-chalk-3">
              {setTypeUi[item.mainSetType].label}, {item.setCount}{" "}
              {item.setCount === 1 ? "série" : "séries"}
            </p>
          </div>
          <p className="type-figure shrink-0 text-lg whitespace-nowrap">
            {formatLoadKg(item.bestSet.loadKg)}
            <span className="px-1 text-chalk-3">×</span>
            {item.bestSet.reps}
          </p>
        </div>
        {item.log ? (
          <p className="mt-3 border-t border-line pt-3 text-sm leading-relaxed text-chalk-2">
            {item.log}
          </p>
        ) : null}
      </Link>
    </li>
  );
}

async function progressApiUrl(exerciseId: string, metric: "load" | "volume") {
  const requestHeaders = await headers();
  const host =
    requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto") ?? "http";
  const origin = host ? `${protocol}://${host}` : "http://localhost:3000";
  const url = new URL(`/api/exercises/${exerciseId}/progress`, origin);

  url.searchParams.set("metric", metric);

  return {
    cookie: requestHeaders.get("cookie"),
    url: url.toString(),
  };
}

async function getExerciseProgressFromApi(
  exerciseId: string,
  metric: "load" | "volume",
) {
  const { cookie, url } = await progressApiUrl(exerciseId, metric);
  const response = await fetch(url, {
    cache: "no-store",
    headers: cookie ? { cookie } : undefined,
  });

  if (response.status === 401) {
    redirect("/");
  }

  if (response.status === 404) {
    notFound();
  }

  if (!response.ok) {
    throw new Error(`Failed to load exercise progress: ${response.status}`);
  }

  return exerciseProgressResponseSchema.parse(await response.json());
}

export default async function ExerciseProgressPage({
  params,
  searchParams,
}: {
  params: ProgressPageParams;
  searchParams: ProgressPageSearchParams;
}) {
  const { exerciseId } = await params;
  const resolvedSearchParams = await searchParams;
  const metric =
    queryValue(resolvedSearchParams.metric) === "volume" ? "volume" : "load";
  const progress = await getExerciseProgressFromApi(exerciseId, metric);

  const { chart, exercise, history, metrics } = progress;
  const chartData = chart.slice(-12).map((point) => ({
    // "qua, 09 de dez" is too long for an axis.
    label: point.label.replace(/^[^,]+, /, ""),
    value: (metric === "volume" ? point.volumeKg : point.loadKg) ?? 0,
  }));

  return (
    <AppShell active="exercise">
      <div data-plate={musclePlate(exercise.muscleGroup)}>
        <Link
          aria-label="Voltar para exercícios"
          className={iconButtonClass()}
          href="/exercise"
        >
          <ChevronLeft strokeWidth={1.75} />
        </Link>

        <header className="mt-5 flex items-center gap-5 sm:gap-7">
          <MuscleThumb
            className="size-24! rounded-card! sm:size-36! sm:rounded-hero!"
            muscleGroup={exercise.muscleGroup}
          />
          <div className="min-w-0">
            <h1 className="type-title break-words">{exercise.name}</h1>
            <p className="mt-2 text-chalk-2">
              {displayTerm(exercise.muscleGroup)}, {displayTerm(exercise.equipment).toLowerCase()}
            </p>
          </div>
        </header>

        {history.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 items-start gap-x-3 gap-y-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(340px,1fr)]">
            <Card className="p-5 sm:p-6">
              <div className="flex flex-wrap gap-x-9 gap-y-5">
                <Figure
                  label="melhor carga"
                  value={formatLoadKg(metrics.bestLoadKg)}
                />
                <Figure
                  label="1RM estimado"
                  value={formatLoadKg(
                    Math.round(metrics.estimatedOneRmKg * 10) / 10,
                  )}
                />
                <Figure
                  label="volume na última"
                  value={formatCompactVolumeKg(metrics.lastVolumeKg)}
                />
              </div>
              <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                <h2 className="type-heading">Progressão</h2>
                <Segmented
                  className="bg-surface-2"
                  label="Métrica"
                  options={(["load", "volume"] as const).map((option) => ({
                    active: metric === option,
                    href: metricHref(exerciseId, option),
                    label: option === "load" ? "Carga" : "Volume",
                  }))}
                />
              </div>
              {chartData.length > 0 ? (
                <LineChart
                  caption={
                    metric === "volume"
                      ? "Volume por sessão"
                      : "Maior carga por sessão"
                  }
                  className="mt-4"
                  data={chartData}
                  format={metric === "volume" ? "volume" : "kg"}
                  key={metric}
                />
              ) : (
                <p className="mt-4 text-chalk-2">
                  Conclua uma série válida para ver o gráfico.
                </p>
              )}
            </Card>

            <section>
              <h2 className="type-heading">Sessões</h2>
              <ul className="mt-4 grid gap-2">
                {history.map((item) => (
                  <HistoryItem item={item} key={item.sessionId} />
                ))}
              </ul>
            </section>
          </div>
        ) : (
          <Card className="mt-8 px-6 py-10 sm:px-8">
            <h2 className="type-heading">Sem histórico ainda</h2>
            <p className="mt-2 max-w-[46ch] text-chalk-2">
              Inclua este exercício em um treino e finalize a sessão. A carga e
              o volume de cada dia aparecem aqui.
            </p>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
