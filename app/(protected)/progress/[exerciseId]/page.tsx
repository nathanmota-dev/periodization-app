import Link from "next/link";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";

import {
  AppIcon,
  MiniLabel,
  MobileShell,
  SurfaceCard,
  cn,
} from "@/app/components/mobile-ui";
import {
  exerciseProgressResponseSchema,
  type ExerciseProgressResponseDto,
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

function formatLoad(value: number) {
  return `${value.toLocaleString("pt-BR", {
    maximumFractionDigits: Number.isInteger(value) ? 0 : 2,
  })} kg`;
}

function formatCompactVolume(value: number) {
  if (value >= 1000) {
    return `${(value / 1000).toLocaleString("pt-BR", {
      maximumFractionDigits: 1,
    })}t`;
  }

  return `${value.toLocaleString("pt-BR", {
    maximumFractionDigits: Number.isInteger(value) ? 0 : 2,
  })} kg`;
}

function metricHref(exerciseId: string, metric: "load" | "volume") {
  return `/progress/${exerciseId}?metric=${metric}`;
}

function setTypeLabel(type: ExerciseProgressHistoryItemDto["mainSetType"]) {
  const labels: Record<ExerciseProgressHistoryItemDto["mainSetType"], string> = {
    warm_up: "Warm-up",
    feeder: "Feeder",
    top_set: "Top set",
    back_off: "Back-off",
    normal: "Normal",
    drop_set: "Drop set",
    rest_pause: "Rest-pause",
    failure: "Falha",
    partial: "Partial",
  };

  return labels[type];
}

function buildChartGeometry(data: Array<{ label: string; value: number }>) {
  const width = 320;
  const height = 205;
  const padding = {
    top: 16,
    right: 12,
    bottom: 34,
    left: 38,
  };
  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;

  if (!data.length) {
    return null;
  }

  const values = data.map((item) => item.value);
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const range = maxValue - minValue || Math.max(maxValue, 1);
  const startX = padding.left;
  const stepX = data.length > 1 ? innerWidth / (data.length - 1) : 0;

  const points = data.map((item, index) => {
    const normalized = (item.value - minValue) / range;
    const x = startX + stepX * index;
    const y = padding.top + innerHeight - normalized * innerHeight;

    return {
      ...item,
      x,
      y,
    };
  });
  const linePath = points
    .map((point, index) =>
      `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`,
    )
    .join(" ");
  const areaPath = `${linePath} L ${points[points.length - 1]!.x.toFixed(
    2,
  )} ${(padding.top + innerHeight).toFixed(2)} L ${points[0]!.x.toFixed(
    2,
  )} ${(padding.top + innerHeight).toFixed(2)} Z`;
  const ticks = Array.from({ length: 4 }, (_, index) => {
    const ratio = index / 3;
    const value = maxValue - (maxValue - minValue) * ratio;
    const y = padding.top + innerHeight * ratio;

    return {
      value,
      y,
    };
  });

  return {
    areaPath,
    height,
    linePath,
    points,
    ticks,
    width,
  };
}

function ProgressChart({
  metric,
  chart,
}: {
  metric: "load" | "volume";
  chart: ExerciseProgressResponseDto["chart"];
}) {
  const visibleChart = chart.slice(-6);
  const geometry = buildChartGeometry(
    visibleChart.map((point) => ({
      label: point.label,
      value: metric === "volume" ? point.volumeKg ?? 0 : point.loadKg ?? 0,
    })),
  );

  if (!geometry) {
    return (
      <SurfaceCard className="mt-4 px-4 py-5">
        <p className="text-sm text-[#aeb6c7]">
          Sem dados suficientes para montar o gráfico ainda.
        </p>
      </SurfaceCard>
    );
  }

  return (
    <SurfaceCard className="mt-4 overflow-hidden bg-[#08090c] px-3 py-4">
      <svg className="h-[205px] w-full" role="img" viewBox="0 0 320 205">
        <defs>
          <linearGradient id="progressArea" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#2f7bff" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#2f7bff" stopOpacity="0.06" />
          </linearGradient>
        </defs>

        {geometry.ticks.map((tick) => (
          <line
            key={tick.y}
            stroke="#1c2432"
            strokeDasharray="3 5"
            strokeWidth="1"
            x1="38"
            x2="308"
            y1={tick.y}
            y2={tick.y}
          />
        ))}

        {geometry.ticks.map((tick) => (
          <text
            fill="#b8c7e8"
            fontSize="11"
            key={`${tick.value}-${tick.y}`}
            x="6"
            y={tick.y + 4}
          >
            {metric === "volume"
              ? Math.round(tick.value).toLocaleString("pt-BR")
              : tick.value.toLocaleString("pt-BR", {
                  maximumFractionDigits: Number.isInteger(tick.value) ? 0 : 1,
                })}
          </text>
        ))}

        <path d={geometry.areaPath} fill="url(#progressArea)" />
        <path
          d={geometry.linePath}
          fill="none"
          stroke="#2f7bff"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="3"
        />

        {geometry.points.map((point) => (
          <circle
            cx={point.x}
            cy={point.y}
            fill="#07080b"
            key={`${point.label}-${point.x}`}
            r="4"
            stroke="#2f7bff"
            strokeWidth="2"
          />
        ))}

        {geometry.points.map((point) => (
          <text
            fill="#b8c7e8"
            fontSize="10"
            key={`${point.label}-text`}
            textAnchor="middle"
            x={point.x}
            y="190"
          >
            {point.label}
          </text>
        ))}
      </svg>
    </SurfaceCard>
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

  return (
    <MobileShell activeNav="exercise">
      <header className="flex h-[77px] items-center gap-3 border-b border-[#23242a] px-4 lg:mx-auto lg:max-w-[1180px] lg:border-b-0 lg:px-10 lg:pt-10">
        <Link
          aria-label="Voltar"
          className="grid h-8 w-8 place-items-center rounded-full bg-[#26272d] text-[#aeb6c7]"
          href="/exercise"
        >
          <AppIcon className="h-5 w-5" name="back" />
        </Link>

        <div className="min-w-0">
          <h1 className="truncate text-[22px] font-black leading-6 tracking-[-0.06em]">
            {progress.exercise.name}
          </h1>
          <p className="mt-0.5 truncate text-xs font-black uppercase tracking-wider text-[#aeb6c7]">
            {progress.exercise.muscleGroup} • {progress.exercise.equipment}
          </p>
        </div>
      </header>

      <div className="px-4 pb-28 pt-5 lg:mx-auto lg:max-w-[1180px] lg:px-10 lg:pb-12 lg:pt-5">
        <section className="grid grid-cols-3 gap-2">
          <SurfaceCard className="px-3 py-4">
            <div className="flex items-center gap-1.5 text-[#c77dff]">
              <AppIcon className="h-3.5 w-3.5" name="trophy" />
              <MiniLabel className="leading-3">Melhor Carga</MiniLabel>
            </div>
            <p className="mt-4 text-[23px] font-black leading-none tracking-[-0.05em]">
              {progress.metrics.bestLoadKg > 0
                ? formatLoad(progress.metrics.bestLoadKg)
                : "0 kg"}
            </p>
          </SurfaceCard>

          <SurfaceCard className="px-3 py-4">
            <div className="flex items-center gap-1.5 text-[#2f7bff]">
              <AppIcon className="h-3.5 w-3.5" name="wave" />
              <MiniLabel className="leading-3">Melhor 1RM</MiniLabel>
            </div>
            <p className="mt-4 text-[23px] font-black leading-none tracking-[-0.05em]">
              {progress.metrics.estimatedOneRmKg > 0
                ? formatLoad(progress.metrics.estimatedOneRmKg)
                : "0 kg"}
            </p>
          </SurfaceCard>

          <SurfaceCard className="px-3 py-4">
            <div className="flex items-center gap-1.5 text-[#31c48d]">
              <AppIcon className="h-3.5 w-3.5" name="chart" />
              <MiniLabel className="leading-3">Vol. Último</MiniLabel>
            </div>
            <p className="mt-4 text-[23px] font-black leading-none tracking-[-0.05em]">
              {formatCompactVolume(progress.metrics.lastVolumeKg)}
            </p>
          </SurfaceCard>
        </section>

        <div className="lg:grid lg:grid-cols-[minmax(0,1.25fr)_minmax(340px,0.75fr)] lg:items-start lg:gap-6">
        <section className="mt-7 lg:mt-8">
          <div className="flex items-center justify-between">
            <h2 className="text-[20px] font-black leading-6 tracking-[-0.04em]">
              Progressão
            </h2>
            <div className="flex rounded bg-[#272930] p-1 text-[12px] font-black">
              {(["load", "volume"] as const).map((option) => (
                <Link
                  className={cn(
                    "rounded px-4 py-2",
                    metric === option ? "bg-[#07080b] text-white" : "text-[#b8bfce]",
                  )}
                  href={metricHref(exerciseId, option)}
                  key={option}
                >
                  {option === "load" ? "Carga" : "Volume"}
                </Link>
              ))}
            </div>
          </div>

          <ProgressChart chart={progress.chart} metric={metric} />
        </section>

        <section className="mt-7 lg:mt-8">
          <h2 className="text-[20px] font-black leading-6 tracking-[-0.04em]">
            Histórico Recente
          </h2>

          <div className="mt-4 space-y-3">
            {progress.history.length > 0 ? (
              progress.history.map((item) => (
                <SurfaceCard className="px-3 py-3" key={item.sessionId}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="grid h-[52px] w-[52px] place-items-center rounded bg-[#26272d] text-center text-[#d9dde8]">
                        <AppIcon className="mx-auto h-4 w-4" name="calendar" />
                        <span className="text-[10px] font-black">
                          {item.dateLabel}
                        </span>
                      </div>
                      <div>
                        <h3 className="text-[16px] font-black leading-5">
                          {item.dateLabel}
                        </h3>
                        <p className="text-[13px] text-[#b8bfce]">
                          {item.setCount} séries
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-[10px] font-black uppercase text-[#b8bfce]">
                        {setTypeLabel(item.mainSetType)}
                      </p>
                      <div className="mt-2 flex items-center justify-end gap-2">
                        {item.isPr ? (
                          <span className="rounded bg-[#35124c] px-2 py-1 text-[10px] font-black text-[#c77dff]">
                            PR
                          </span>
                        ) : null}
                        <span className="font-mono text-[15px] font-black tracking-wide">
                          {formatLoad(item.bestSet.loadKg)} × {item.bestSet.reps}
                        </span>
                      </div>
                    </div>
                  </div>

                  {item.log ? (
                    <div className="mt-3 border-t border-[#24262d] pt-3">
                      <p className="text-[11px] font-black uppercase tracking-wide text-[#7f9bd2]">
                        Log
                      </p>
                      <p className="mt-1 text-[13px] leading-5 text-[#d9deea]">
                        {item.log}
                      </p>
                    </div>
                  ) : null}
                </SurfaceCard>
              ))
            ) : (
              <SurfaceCard className="px-4 py-5">
                <p className="text-sm text-[#aeb6c7]">
                  Esse exercício ainda não apareceu em sessões concluídas.
                </p>
              </SurfaceCard>
            )}
          </div>
        </section>
        </div>
      </div>
    </MobileShell>
  );
}
