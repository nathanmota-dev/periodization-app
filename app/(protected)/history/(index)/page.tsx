import { ChartColumn } from "lucide-react";
import Link from "next/link";

import { AppShell } from "@/app/components/app-shell";
import { SessionBar } from "@/app/components/charts";
import {
  FilterArea,
  FilterResults,
  Segmented,
} from "@/app/components/filters";
import { PlateChip } from "@/app/components/plate";
import {
  buttonClass,
  Card,
  EmptyState,
  Figure,
  PageHeader,
  PrBadge,
} from "@/app/components/ui";
import { monthLabel } from "@/app/dates";
import { workoutPlate } from "@/app/plates";
import { loadProtected } from "@/app/protected-data";
import type { ListWorkoutSessionsResponseDto } from "@/lib/workouts/dtos";
import { listWorkoutSessions } from "@/lib/workouts/workout-sessions.service";

import { HistoryResultsSkeleton } from "./results-skeleton";

type HistoryPageSearchParams = Promise<{
  period?: string | string[];
}>;

type Period = "7d" | "30d" | "month" | "all";

type SessionListItem = ListWorkoutSessionsResponseDto["sessions"][number];

const periods: Array<{ label: string; value: Period }> = [
  { label: "7 dias", value: "7d" },
  { label: "30 dias", value: "30d" },
  { label: "Mês", value: "month" },
  { label: "Tudo", value: "all" },
];

function queryValue(value?: string | string[]) {
  if (Array.isArray(value)) {
    return value[0];
  }

  return value;
}

function historyHref(period: Period) {
  return period === "7d" ? "/history" : `/history?period=${period}`;
}

function sessionPlate(session: SessionListItem) {
  return workoutPlate({ name: session.templateName, focus: session.focus });
}

function groupByMonth(sessions: SessionListItem[]) {
  const groups = new Map<string, SessionListItem[]>();

  for (const session of sessions) {
    const month = monthLabel(session.completedAt);

    groups.set(month, [...(groups.get(month) ?? []), session]);
  }

  return [...groups.entries()];
}

function SessionRow({ session }: { session: SessionListItem }) {
  return (
    <Link
      className="flex items-center gap-4 rounded-card bg-surface p-4 transition-colors hover:bg-surface-2"
      href={`/history/${session.id}`}
    >
      <PlateChip color={sessionPlate(session)} name={session.templateName} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="truncate text-base font-bold">
            {session.templateName}
          </h3>
          {session.prCount > 0 ? <PrBadge>{session.prCount}</PrBadge> : null}
        </div>
        <p className="truncate text-[13px] text-chalk-3">
          {session.dateLabel}, {session.durationMinutes} min
        </p>
      </div>
      <p className="type-figure shrink-0 text-xl">
        {session.validSetCount}
        <span className="ml-1 text-xs font-semibold tracking-normal text-chalk-3">
          {session.validSetCount === 1 ? "série" : "séries"}
        </span>
      </p>
    </Link>
  );
}

export default async function History({
  searchParams,
}: {
  searchParams: HistoryPageSearchParams;
}) {
  const resolvedSearchParams = await searchParams;
  const period = queryValue(resolvedSearchParams.period);
  const normalizedPeriod: Period =
    period === "30d" || period === "month" || period === "all" ? period : "7d";
  const data = await loadProtected(
    listWorkoutSessions({ period: normalizedPeriod }),
  );

  return (
    <AppShell active="history">
      <PageHeader
        actions={
          <Link
            className={buttonClass({ variant: "secondary" })}
            href="/stats"
          >
            <ChartColumn strokeWidth={1.75} />
            Estatísticas
          </Link>
        }
        title="Histórico"
      />

      <FilterArea>
        <Segmented
          className="mt-6 sm:max-w-[440px]"
          label="Período"
          options={periods.map(({ label, value }) => ({
            active: normalizedPeriod === value,
            href: historyHref(value),
            label,
          }))}
        />

        <FilterResults skeleton={<HistoryResultsSkeleton />}>
          {data.sessions.length > 0 ? (
            <>
              <Card className="mt-3 grid gap-x-10 gap-y-7 p-6 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-center">
                <div className="flex gap-9 lg:grid lg:gap-6 lg:pr-4">
                  <Figure
                    label={
                      data.summary.workoutsInPeriod === 1 ? "treino" : "treinos"
                    }
                    value={data.summary.workoutsInPeriod}
                  />
                  <Figure
                    label="séries válidas"
                    value={data.summary.validSetsInPeriod}
                  />
                  <Figure
                    label={data.summary.prsInPeriod === 1 ? "recorde" : "recordes"}
                    value={data.summary.prsInPeriod}
                  />
                </div>
                <SessionBar
                  className="min-w-0"
                  sessions={[...data.sessions].reverse().map((session) => ({
                    color: sessionPlate(session),
                    dateLabel: session.dateLabel,
                    href: `/history/${session.id}`,
                    id: session.id,
                    name: session.templateName,
                    validSetCount: session.validSetCount,
                  }))}
                />
              </Card>

              {groupByMonth(data.sessions).map(([month, sessions]) => (
                <section className="mt-9" key={month}>
                  <h2 className="type-heading">{month}</h2>
                  <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                    {sessions.map((session) => (
                      <SessionRow key={session.id} session={session} />
                    ))}
                  </div>
                </section>
              ))}
            </>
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
              Escolha um período maior ou finalize um treino para ele aparecer
              aqui.
            </EmptyState>
          )}
        </FilterResults>
      </FilterArea>
    </AppShell>
  );
}
