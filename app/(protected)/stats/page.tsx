import { ArrowRight, TrendingDown, TrendingUp } from "lucide-react";
import Link from "next/link";

import { AppShell } from "@/app/components/app-shell";
import { BodyMap, toIntensity } from "@/app/components/body-map";
import { BarChart } from "@/app/components/charts";
import {
  FilterArea,
  FilterResults,
  Segmented,
} from "@/app/components/filters";
import {
  buttonClass,
  Card,
  EmptyState,
  Figure,
  PageHeader,
  PrBadge,
  textLinkClass,
} from "@/app/components/ui";
import { displayTerm, musclePlate } from "@/app/plates";
import { loadProtected } from "@/app/protected-data";
import { formatPrType, formatPrValue } from "@/app/workout-ui";
import { getStatsOverview } from "@/lib/dashboard/dashboard-statistics.service";
import type { StatsPeriod } from "@/lib/dashboard/dtos";

import { StatsResultsSkeleton } from "./results-skeleton";

type StatsPageSearchParams = Promise<{ period?: string | string[] }>;

const periods: Array<{
  chartTitle: string;
  comparison: string;
  label: string;
  value: StatsPeriod;
}> = [
  {
    chartTitle: "Séries por dia",
    comparison: "no mesmo ponto da semana passada",
    label: "Semana",
    value: "week",
  },
  {
    chartTitle: "Séries por semana",
    comparison: "no mesmo ponto do mês passado",
    label: "Mês",
    value: "month",
  },
  {
    chartTitle: "Séries nas últimas 6 semanas",
    comparison: "período anterior",
    label: "Tudo",
    value: "all",
  },
];

export default async function Stats({
  searchParams,
}: {
  searchParams: StatsPageSearchParams;
}) {
  const { period: rawPeriod } = await searchParams;
  const requested = Array.isArray(rawPeriod) ? rawPeriod[0] : rawPeriod;
  const period =
    periods.find(({ value }) => value === requested) ?? periods[0]!;
  const stats = await loadProtected(
    getStatsOverview({ period: period.value }),
  );
  const { changePercent, total } = stats.validSets;
  const groups = stats.muscleGroupDistribution;
  const maxSets = Math.max(1, ...groups.map((group) => group.validSetCount));
  const ChangeIcon = (changePercent ?? 0) < 0 ? TrendingDown : TrendingUp;

  return (
    <AppShell active="stats">
      <PageHeader title="Estatísticas" />

      <FilterArea>
        <Segmented
          className="mt-6 sm:max-w-[360px]"
          label="Período"
          options={periods.map(({ label, value }) => ({
            active: period.value === value,
            href: value === "week" ? "/stats" : `/stats?period=${value}`,
            label,
          }))}
        />

        <FilterResults skeleton={<StatsResultsSkeleton />}>
          {stats.frequency.workoutsCompleted > 0 ? (
            <div className="mt-3 grid grid-cols-1 items-start gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <Card className="p-6 lg:row-span-2">
                <h2 className="type-heading">Séries por músculo</h2>
                <BodyMap
                  className="mt-5 h-[300px] sm:h-[360px]"
                  intensityByGroup={toIntensity(
                    groups.map((group) => ({
                      muscleGroup: group.muscleGroup,
                      value: group.validSetCount,
                    })),
                  )}
                  label="Músculos treinados no período"
                />
                <ul className="mt-6 grid gap-4">
                  {groups.map((group) => (
                    <li
                      className="grid grid-cols-[6.5rem_minmax(0,1fr)_auto] items-center gap-3 text-sm font-semibold"
                      data-plate={musclePlate(group.muscleGroup)}
                      key={group.muscleGroup}
                    >
                      <span className="truncate">
                        {displayTerm(group.muscleGroup)}
                      </span>
                      <span className="h-2.5 overflow-hidden rounded-full bg-surface-2">
                        <span
                          className="block h-full rounded-full bg-plate"
                          style={{
                            width: `${(group.validSetCount / maxSets) * 100}%`,
                          }}
                        />
                      </span>
                      <span className="min-w-[4.75rem] text-right tabular-nums">
                        {group.validSetCount}
                        <span className="ml-2 inline-block w-9 font-medium text-chalk-3">
                          {group.percentage}%
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </Card>

              <Card className="p-6">
                <h2 className="type-heading">{period.chartTitle}</h2>
                <div className="mt-5 flex flex-wrap items-end gap-x-9 gap-y-4">
                  <Figure label="séries válidas" value={total} />
                  <Figure
                    label={
                      period.value === "week"
                        ? `de ${stats.frequency.targetWorkoutDays} treinos`
                        : "treinos"
                    }
                    value={stats.frequency.workoutsCompleted}
                  />
                  {changePercent !== undefined ? (
                    <p className="flex items-center gap-2 pb-0.5 text-sm font-medium text-chalk-2">
                      <ChangeIcon aria-hidden="true" className="size-4" />
                      <span>
                        <span className="font-bold text-chalk">
                          {changePercent > 0 ? "+" : ""}
                          {changePercent}%
                        </span>{" "}
                        que {period.comparison}
                      </span>
                    </p>
                  ) : null}
                </div>
                <BarChart
                  caption={period.chartTitle}
                  className="mt-5"
                  data={stats.weeklyValidSetsChart.map((bucket) => ({
                    label: bucket.label,
                    value: bucket.validSetCount,
                  }))}
                  format="sets"
                />
              </Card>

              {stats.recentPr ? (
                <Card className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <h2 className="type-heading">Recorde mais recente</h2>
                    <PrBadge>{formatPrType(stats.recentPr)}</PrBadge>
                  </div>
                  <p className="type-figure mt-5 text-[2rem]">
                    {formatPrValue(stats.recentPr)}
                  </p>
                  <p className="mt-2 text-chalk-2">{stats.recentPr.exerciseName}</p>
                  {stats.recentPr.exerciseId ? (
                    <Link
                      className={`${textLinkClass} mt-3`}
                      href={`/progress/${stats.recentPr.exerciseId}`}
                    >
                      Ver progressão
                      <ArrowRight />
                    </Link>
                  ) : null}
                </Card>
              ) : null}
            </div>
          ) : (
            <EmptyState
              action={
                <Link className={buttonClass()} href="/training">
                  Treinar agora
                </Link>
              }
              className="mt-3"
              title="Nenhum treino neste período"
            >
              Finalize um treino para ver séries por músculo, volume da semana e
              recordes.
            </EmptyState>
          )}
        </FilterResults>
      </FilterArea>
    </AppShell>
  );
}
