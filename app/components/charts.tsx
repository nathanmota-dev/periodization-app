"use client";

import Link from "next/link";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";

import type { PlateColor } from "@/app/plates";

import { cn } from "./ui";

type ChartPoint = { label: string; value: number };

type ValueFormat = "kg" | "volume" | "sets";

const CHART_HEIGHT = 240;
const PADDING = { bottom: 30, left: 44, right: 16, top: 26 };

function formatValue(value: number, format: ValueFormat) {
  if (format === "sets") {
    return `${value} ${value === 1 ? "série" : "séries"}`;
  }

  if (format === "volume" && value >= 1000) {
    return `${(value / 1000).toLocaleString("pt-BR", {
      maximumFractionDigits: 1,
    })} t`;
  }

  return `${value.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} kg`;
}

function formatTick(value: number, format: ValueFormat) {
  return format === "volume" && value >= 1000
    ? `${(value / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} t`
    : value.toLocaleString("pt-BR", { maximumFractionDigits: 1 });
}

/** Round axis limits with at most five steps. */
function buildScale(min: number, max: number) {
  const span = max - min || Math.max(Math.abs(max) * 0.2, 1);
  const rough = span / 3;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step =
    [1, 2, 2.5, 5, 10].find((factor) => factor * magnitude >= rough)! *
    magnitude;
  const start = Math.max(0, Math.floor(min / step) * step);
  const end = Math.max(Math.ceil(max / step) * step, start + step);
  const ticks: number[] = [];

  for (let tick = start; tick <= end + step / 1000; tick += step) {
    ticks.push(Math.round(tick * 1000) / 1000);
  }

  return { end: ticks.at(-1)!, start, ticks };
}

function useWidth(initial: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(initial);

  useEffect(() => {
    const element = ref.current;

    if (!element) {
      return;
    }

    const observer = new ResizeObserver(([entry]) => {
      setWidth(Math.max(240, entry!.contentRect.width));
    });

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return { ref, width };
}

function DataTable({
  caption,
  data,
  format,
}: {
  caption: string;
  data: ChartPoint[];
  format: ValueFormat;
}) {
  return (
    <table className="sr-only">
      <caption>{caption}</caption>
      <tbody>
        {data.map((point, index) => (
          <tr key={`${point.label}-${index}`}>
            <th scope="row">{point.label}</th>
            <td>{formatValue(point.value, format)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Chart({
  caption,
  className,
  data,
  format,
  kind,
}: {
  caption: string;
  className?: string;
  data: ChartPoint[];
  format: ValueFormat;
  kind: "line" | "bar";
}) {
  const gradientId = useId();
  const { ref, width } = useWidth(640);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const values = data.map((point) => point.value);
  const scale = buildScale(
    kind === "bar" ? 0 : Math.min(...values),
    Math.max(...values),
  );
  const innerWidth = width - PADDING.left - PADDING.right;
  const baseline = CHART_HEIGHT - PADDING.bottom;
  const band = innerWidth / data.length;
  const points = data.map((point, index) => ({
    ...point,
    x:
      kind === "bar"
        ? PADDING.left + band * (index + 0.5)
        : PADDING.left +
          (data.length > 1
            ? (innerWidth / (data.length - 1)) * index
            : innerWidth / 2),
    y:
      baseline -
      ((point.value - scale.start) / (scale.end - scale.start)) *
        (baseline - PADDING.top),
  }));
  const line = points
    .map((point, index) => `${index ? "L" : "M"}${point.x} ${point.y}`)
    .join("");
  const labelWidth = Math.max(...data.map(({ label }) => label.length)) * 6.6 + 16;
  const labelStep = Math.ceil(
    data.length / Math.max(1, Math.floor(innerWidth / labelWidth)),
  );
  const maxIndex = values.lastIndexOf(Math.max(...values));
  const active = activeIndex === null ? null : points[activeIndex];

  function handlePointer(event: PointerEvent<SVGSVGElement>) {
    const x = event.clientX - event.currentTarget.getBoundingClientRect().left;
    let nearest = 0;

    points.forEach((point, index) => {
      if (Math.abs(point.x - x) < Math.abs(points[nearest]!.x - x)) {
        nearest = index;
      }
    });

    setActiveIndex(nearest);
  }

  function handleKey(event: KeyboardEvent<SVGSVGElement>) {
    const direction =
      event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;

    if (!direction) {
      return;
    }

    event.preventDefault();
    setActiveIndex((current) =>
      Math.min(
        data.length - 1,
        Math.max(0, (current ?? data.length - 1) + direction),
      ),
    );
  }

  return (
    <div className={cn("relative", className)} ref={ref}>
      <svg
        aria-label={`${caption}. Use as setas para percorrer os valores.`}
        className="block touch-pan-y rounded-lg"
        height={CHART_HEIGHT}
        onBlur={() => setActiveIndex(null)}
        onFocus={() => setActiveIndex(data.length - 1)}
        onKeyDown={handleKey}
        onPointerDown={handlePointer}
        onPointerLeave={() => setActiveIndex(null)}
        onPointerMove={handlePointer}
        role="img"
        tabIndex={0}
        width={width}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--plate)" stopOpacity="0.24" />
            <stop offset="100%" stopColor="var(--plate)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {scale.ticks.map((tick) => {
          const y =
            baseline -
            ((tick - scale.start) / (scale.end - scale.start)) *
              (baseline - PADDING.top);

          return (
            <g key={tick}>
              <line
                stroke="var(--line)"
                x1={PADDING.left}
                x2={width - PADDING.right}
                y1={y}
                y2={y}
              />
              <text
                className="tabular-nums"
                fill="var(--chalk-3)"
                fontSize="12"
                fontWeight="500"
                textAnchor="end"
                x={PADDING.left - 10}
                y={y + 4}
              >
                {formatTick(tick, format)}
              </text>
            </g>
          );
        })}

        {kind === "line" ? (
          <>
            {points.length > 1 ? (
              <path
                d={`${line}L${points.at(-1)!.x} ${baseline}L${points[0]!.x} ${baseline}Z`}
                fill={`url(#${gradientId})`}
              />
            ) : null}
            {active ? (
              <line
                stroke="var(--chalk-3)"
                x1={active.x}
                x2={active.x}
                y1={PADDING.top - 8}
                y2={baseline}
              />
            ) : null}
            <path
              d={line}
              fill="none"
              stroke="var(--plate-bright)"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
            />
            {points.map((point, index) => (
              <circle
                cx={point.x}
                cy={point.y}
                fill="var(--plate-bright)"
                key={index}
                r={index === activeIndex ? 6 : 4}
                stroke="var(--surface)"
                strokeWidth="2"
              />
            ))}
          </>
        ) : (
          points.map((point, index) => {
            const barWidth = Math.min(24, band - 2);
            const height = baseline - point.y;
            const radius = Math.min(4, height);

            return height > 0 ? (
              <path
                d={`M${point.x - barWidth / 2} ${baseline}v${-(height - radius)}q0 ${-radius} ${radius} ${-radius}h${barWidth - radius * 2}q${radius} 0 ${radius} ${radius}v${height - radius}z`}
                fill="var(--plate)"
                key={index}
                opacity={
                  activeIndex === null || activeIndex === index ? 1 : 0.5
                }
              />
            ) : null;
          })
        )}

        {active === null && points[maxIndex]!.value > 0 ? (
          <text
            fill="var(--chalk)"
            fontSize="13"
            fontWeight="700"
            textAnchor={
              points[maxIndex]!.x > width - 48
                ? "end"
                : points[maxIndex]!.x < PADDING.left + 20
                  ? "start"
                  : "middle"
            }
            x={points[maxIndex]!.x}
            y={points[maxIndex]!.y - 11}
          >
            {kind === "bar"
              ? points[maxIndex]!.value
              : formatValue(points[maxIndex]!.value, format)}
          </text>
        ) : null}

        {points.map((point, index) =>
          (data.length - 1 - index) % labelStep === 0 ? (
            <text
              fill="var(--chalk-3)"
              fontSize="12"
              fontWeight="500"
              key={index}
              textAnchor={
                kind === "line" && index === data.length - 1 && data.length > 1
                  ? "end"
                  : "middle"
              }
              x={
                kind === "line" && index === data.length - 1 && data.length > 1
                  ? point.x + 10
                  : point.x
              }
              y={CHART_HEIGHT - 8}
            >
              {point.label}
            </text>
          ) : null,
        )}
      </svg>

      {active ? (
        <div
          className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-xl bg-surface-3 px-3 py-2 text-center whitespace-nowrap shadow-lg"
          style={{ left: Math.min(width - 48, Math.max(48, active.x)) }}
        >
          <p className="text-sm leading-tight font-bold">
            {formatValue(active.value, format)}
          </p>
          <p className="text-xs font-medium text-chalk-2">{active.label}</p>
        </div>
      ) : null}
      <DataTable caption={caption} data={data} format={format} />
    </div>
  );
}

type ChartProps = {
  caption: string;
  className?: string;
  data: ChartPoint[];
  format: ValueFormat;
};

export function LineChart(props: ChartProps) {
  return <Chart {...props} kind="line" />;
}

export function BarChart(props: ChartProps) {
  return <Chart {...props} kind="bar" />;
}

export type SessionBarItem = {
  color: PlateColor;
  dateLabel: string;
  href: string;
  id: string;
  name: string;
  validSetCount: number;
};

/** Each workout of the period is a plate on the bar, oldest near the collar. */
export function SessionBar({
  className,
  sessions,
}: {
  className?: string;
  sessions: SessionBarItem[];
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const max = Math.max(1, ...sessions.map((session) => session.validSetCount));
  const active = sessions.find((session) => session.id === activeId);

  useEffect(() => {
    const element = scrollRef.current;

    if (element) {
      element.scrollLeft = element.scrollWidth;
    }
  }, [sessions.length]);

  return (
    <div className={className}>
      <div className="no-scrollbar overflow-x-auto" ref={scrollRef}>
        <div className="relative flex h-[132px] w-max min-w-full items-center pr-10 pl-16">
          <span className="absolute inset-y-0 left-0 my-auto h-2.5 w-11 bg-linear-to-b from-[#a4a8af] to-[#5f636a]" />
          <span className="absolute inset-y-0 left-11 my-auto h-9 w-3 rounded-[4px] bg-linear-to-b from-[#d6d8db] to-[#7c8087]" />
          <span className="absolute inset-y-0 right-0 left-14 my-auto h-4 rounded-r-full bg-linear-to-b from-[#c9ccd1] to-[#777b82]" />
          {sessions.map((session, index) => (
            <Link
              aria-label={`${session.name}, ${session.dateLabel}, ${session.validSetCount} séries válidas`}
              className="group relative flex h-full items-center px-px"
              data-plate={session.color}
              href={session.href}
              key={session.id}
              onBlur={() => setActiveId(null)}
              onFocus={() => setActiveId(session.id)}
              onPointerEnter={() => setActiveId(session.id)}
              onPointerLeave={() => setActiveId(null)}
            >
              <span
                className="plate-slide block w-[22px] rounded-[5px] bg-plate shadow-[inset_3px_0_0_rgb(255_255_255/0.28),inset_-3px_0_0_rgb(0_0_0/0.22)] transition-[filter] group-hover:brightness-115"
                style={{
                  animationDelay: `${Math.min(index, 12) * 40}ms`,
                  height: `${40 + (session.validSetCount / max) * 60}%`,
                }}
              />
            </Link>
          ))}
        </div>
      </div>
      <p aria-hidden="true" className="mt-3 text-[13px] text-chalk-3">
        {active ? (
          <>
            <span className="font-semibold text-chalk">{active.name}</span>,{" "}
            {active.dateLabel.toLowerCase()}, {active.validSetCount}{" "}
            {active.validSetCount === 1 ? "série válida" : "séries válidas"}
          </>
        ) : (
          "Cada anilha é um treino. A altura mostra as séries válidas."
        )}
      </p>
    </div>
  );
}
