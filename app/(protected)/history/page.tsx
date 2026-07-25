import Link from "next/link";

import { AppIcon, MobileShell, SurfaceCard, cn } from "@/app/components/mobile-ui";
import { fetchProtectedApi } from "@/app/internal-api";
import { listWorkoutSessionsResponseSchema } from "@/lib/workouts/dtos";

type HistoryPageSearchParams = Promise<{
  period?: string | string[];
}>;

function queryValue(value?: string | string[]) {
  if (Array.isArray(value)) {
    return value[0];
  }

  return value;
}

function historyHref(period: "7d" | "30d" | "month" | "all") {
  return period === "7d" ? "/history" : `/history?period=${period}`;
}

export default async function History({
  searchParams,
}: {
  searchParams: HistoryPageSearchParams;
}) {
  const resolvedSearchParams = await searchParams;
  const period = queryValue(resolvedSearchParams.period);
  const normalizedPeriod =
    period === "30d" || period === "month" || period === "all" ? period : "7d";
  const data = await fetchProtectedApi(
    `/api/workout-sessions?period=${normalizedPeriod}`,
    listWorkoutSessionsResponseSchema,
  );

  return (
    <MobileShell activeNav="history">
      <div className="px-4 pb-28 pt-5 lg:mx-auto lg:max-w-[1180px] lg:px-10 lg:pb-12 lg:pt-10">
        <header className="flex items-start justify-between">
          <div>
            <h1 className="text-[25px] font-black leading-7 tracking-[-0.06em]">
              Historico
            </h1>
            <p className="mt-1 text-[14px] text-[#aeb6c7]">
              Revise sessoes e encontre progresso.
            </p>
          </div>

          <Link
            className="grid h-10 w-10 place-items-center rounded-full bg-[#24262d] text-[#aeb6c7]"
            href="/stats"
          >
            <AppIcon className="h-5 w-5" name="chart" />
          </Link>
        </header>

        <section className="mt-5 grid grid-cols-3 gap-2">
          {[
            [String(data.summary.workoutsInPeriod), "Treinos"],
            [String(data.summary.validSetsInPeriod), "Series validas"],
            [String(data.summary.prsInPeriod), "PRs"],
          ].map(([value, label]) => (
            <SurfaceCard className="px-3 py-4 text-center" key={label}>
              <p className="text-[25px] font-black leading-none tracking-[-0.05em]">
                {value}
              </p>
              <p className="mt-2 text-[11px] font-black uppercase text-[#aeb6c7]">
                {label}
              </p>
            </SurfaceCard>
          ))}
        </section>

        <div className="mt-5 flex flex-wrap gap-2">
          {[
            ["7 dias", "7d"],
            ["30 dias", "30d"],
            ["Este mes", "month"],
            ["Todos", "all"],
          ].map(([label, value]) => (
            <Link
              className={cn(
                "h-9 rounded-full px-5 text-[14px] font-black",
                normalizedPeriod === value
                  ? "bg-white text-[#07080b]"
                  : "bg-[#24262d] text-[#b8bfce]",
              )}
              href={historyHref(value as "7d" | "30d" | "month" | "all")}
              key={value}
              style={normalizedPeriod === value ? { color: "#07080b" } : undefined}
            >
              {label}
            </Link>
          ))}
        </div>

        <section className="mt-5 space-y-3 lg:grid lg:grid-cols-2 lg:gap-4 lg:space-y-0">
          {data.sessions.length > 0 ? (
            data.sessions.map((session) => (
              <Link href={`/history/${session.id}`} key={session.id}>
                <SurfaceCard className="px-4 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-[18px] font-black uppercase">
                          {session.templateName}
                        </h2>
                        {session.prCount > 0 ? (
                          <span className="rounded bg-[#35124c] px-2 py-0.5 text-[10px] font-black text-[#c77dff]">
                            ↗ {session.prCount} PR
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 text-[13px] text-[#aeb6c7]">
                        {session.focus} • {session.durationMinutes} min
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="font-mono text-[14px] font-black">
                        {session.validSetCount} series
                      </p>
                      <p className="mt-1 text-[12px] text-[#aeb6c7]">
                        {session.dateLabel}
                      </p>
                    </div>
                  </div>
                </SurfaceCard>
              </Link>
            ))
          ) : (
            <SurfaceCard className="px-4 py-5">
              <h2 className="text-[17px] font-black">
                Nenhuma sessao encontrada
              </h2>
              <p className="mt-2 text-sm text-[#aeb6c7]">
                Ajuste o periodo ou finalize um treino para ver o historico.
              </p>
            </SurfaceCard>
          )}
        </section>
      </div>
    </MobileShell>
  );
}
