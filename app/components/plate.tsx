import { useId } from "react";

import {
  monogram,
  platesPerSide,
  type PlateColor,
  BARBELL_KG,
  type PlateWeight,
} from "@/app/plates";

import { cn } from "./ui";

/**
 * Large engraved plate. It takes the color of the closest `data-plate`, or its
 * own when `color` is set.
 */
export function Plate({
  className,
  color,
  engraving,
  roll = false,
}: {
  className?: string;
  color?: PlateColor;
  engraving?: string;
  roll?: boolean;
}) {
  const id = useId();

  return (
    <div
      aria-hidden="true"
      className={cn("plate", roll && "plate-roll", className)}
      data-plate={color}
    >
      {engraving ? (
        <svg className="absolute inset-0 size-full" viewBox="0 0 200 200">
          <defs>
            <path d="M 28 100 A 72 72 0 0 1 172 100" id={`${id}-top`} />
            <path d="M 18.5 100 A 81.5 81.5 0 0 0 181.5 100" id={`${id}-end`} />
          </defs>
          <g
            fill="var(--plate-ink)"
            style={{
              fontSize: 15,
              fontStretch: "125%",
              fontWeight: 800,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            <text textAnchor="middle">
              <textPath href={`#${id}-top`} startOffset="50%">
                {engraving}
              </textPath>
            </text>
            <text opacity="0.55" style={{ fontSize: 10.5 }} textAnchor="middle">
              <textPath href={`#${id}-end`} startOffset="50%">
                Periodization
              </textPath>
            </text>
          </g>
        </svg>
      ) : null}
    </div>
  );
}

/** Small plate that identifies a workout in lists. */
export function PlateChip({
  className,
  color,
  name,
}: {
  className?: string;
  color: PlateColor;
  name: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn("plate-chip size-12 text-[15px]", className)}
      data-plate={color}
    >
      {monogram(name)}
    </span>
  );
}

const sideView: Record<
  PlateWeight,
  { fill: string; height: number; width: number }
> = {
  25: { fill: "var(--plate-red)", height: 92, width: 17 },
  20: { fill: "var(--plate-blue)", height: 92, width: 14 },
  15: { fill: "var(--plate-yellow)", height: 92, width: 12 },
  10: { fill: "var(--plate-green)", height: 92, width: 10 },
  5: { fill: "var(--plate-white)", height: 56, width: 9 },
  2.5: { fill: "var(--plate-red)", height: 44, width: 7 },
  1.25: { fill: "#9a9da4", height: 34, width: 6 },
};

function formatKg(value: number) {
  return value.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
}

/** `2×25 + 5` */
function describePlates(plates: PlateWeight[]) {
  return [...new Set(plates)]
    .map((weight) => {
      const count = plates.filter((plate) => plate === weight).length;

      return `${count > 1 ? `${count}×` : ""}${formatKg(weight)}`;
    })
    .join(" + ");
}

/** Side view of the loaded end of the bar for the current weight. */
export function LoadedBar({
  className,
  loadKg,
}: {
  className?: string;
  loadKg: number;
}) {
  const { plates, remainderKg } = platesPerSide(loadKg);
  const sleeveStart = 92;
  const positions = plates.reduce<number[]>((starts, weight, index) => {
    const previous = plates[index - 1];

    starts.push(
      previous === undefined
        ? sleeveStart
        : starts[index - 1]! + sideView[previous].width + 2,
    );

    return starts;
  }, []);
  const lastWeight = plates.at(-1);
  const loadedEnd =
    lastWeight === undefined
      ? sleeveStart
      : positions.at(-1)! + sideView[lastWeight].width;
  const width = Math.max(300, loadedEnd + 30);
  const description =
    plates.length > 0
      ? `${describePlates(plates)} kg de cada lado`
      : loadKg < BARBELL_KG
        ? "Mais leve que a barra"
        : "Só a barra, sem anilhas";

  return (
    <div className={cn("flex items-center gap-4", className)}>
      <svg
        aria-hidden="true"
        className="h-[72px] min-w-0 flex-1"
        preserveAspectRatio="xMinYMid meet"
        viewBox={`0 0 ${width} 96`}
      >
        <rect fill="#70747c" height="8" width="80" x="0" y="44" />
        <rect fill="#a4a8af" height="2.5" width="80" x="0" y="45" />
        <rect fill="#c9ccd1" height="30" rx="3" width="10" x="80" y="33" />
        <rect
          fill="#8b8f96"
          height="15"
          rx="3"
          width={width - 94}
          x="90"
          y="40.5"
        />
        <rect fill="#c3c6cb" height="4" width={width - 98} x="91" y="42.5" />
        {plates.map((weight, index) => {
          const { fill, height, width: plateWidth } = sideView[weight];

          return (
            <g
              className="plate-slide"
              key={`${index}-${weight}`}
              style={{ animationDelay: `${index * 60}ms` }}
            >
              <rect
                fill={fill}
                height={height}
                rx="3.5"
                width={plateWidth}
                x={positions[index]}
                y={48 - height / 2}
              />
              <rect
                fill="#ffffff"
                height={height - 8}
                opacity="0.28"
                rx="1"
                width="2"
                x={positions[index]! + 2}
                y={52 - height / 2}
              />
            </g>
          );
        })}
      </svg>
      <p className="w-[7.5rem] shrink-0 text-[13px] leading-snug text-chalk-3">
        <span className="block font-semibold text-chalk">{description}</span>
        {remainderKg > 0
          ? `Faltam ${formatKg(remainderKg)} kg por lado`
          : "Barra de 20 kg"}
      </p>
    </div>
  );
}
