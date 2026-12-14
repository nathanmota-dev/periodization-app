import type { CSSProperties } from "react";

import { musclePlate, normalizeText } from "@/app/plates";

import { cn } from "./ui";

type Side = "front" | "back";

type MuscleArea = {
  crop: string;
  pattern: RegExp;
  side: Side;
  slugs: string[];
};

/** `crop` is the viewBox that frames the muscle on its side of the sprite. */
const muscleAreas: MuscleArea[] = [
  {
    crop: "205 235 320 320",
    pattern: /peit|chest/,
    side: "front",
    slugs: ["chest"],
  },
  {
    crop: "170 255 380 380",
    pattern: /costa|back|dorsa/,
    side: "back",
    slugs: ["upper-back", "trapezius", "lower-back"],
  },
  {
    crop: "175 220 375 375",
    pattern: /ombro|delto|shoulder/,
    side: "front",
    slugs: ["deltoids"],
  },
  {
    crop: "165 365 260 260",
    pattern: /triceps/,
    side: "back",
    slugs: ["triceps"],
  },
  {
    crop: "165 340 260 260",
    pattern: /biceps/,
    side: "front",
    slugs: ["biceps"],
  },
  {
    crop: "205 640 320 320",
    pattern: /quadriceps|quad\b/,
    side: "front",
    slugs: ["quadriceps"],
  },
  {
    crop: "205 715 310 310",
    pattern: /posterior|hamstring/,
    side: "back",
    slugs: ["hamstring"],
  },
  {
    crop: "200 555 320 320",
    pattern: /glute/,
    side: "back",
    slugs: ["gluteal"],
  },
  {
    crop: "195 955 330 330",
    pattern: /panturrilha|cal(f|ves)/,
    side: "back",
    slugs: ["calves"],
  },
  {
    crop: "205 400 320 320",
    pattern: /abdom|abs|core|obliqu/,
    side: "front",
    slugs: ["abs", "obliques"],
  },
  {
    crop: "85 480 240 240",
    pattern: /antebraco|forearm/,
    side: "front",
    slugs: ["forearm"],
  },
  {
    crop: "205 215 310 310",
    pattern: /trap/,
    side: "back",
    slugs: ["trapezius"],
  },
  {
    crop: "205 640 320 320",
    pattern: /adutor|adductor/,
    side: "front",
    slugs: ["adductors"],
  },
];

function findArea(muscleGroup?: string) {
  const text = normalizeText(muscleGroup ?? "");

  return text ? muscleAreas.find(({ pattern }) => pattern.test(text)) : undefined;
}

/** CSS variables read by `public/body-map.svg`, one per muscle. */
function muscleStyle(intensityByGroup: Record<string, number>) {
  const style: Record<string, string> = {};

  for (const [group, intensity] of Object.entries(intensityByGroup)) {
    const area = findArea(group);

    if (!area || intensity <= 0) {
      continue;
    }

    const percent = Math.round(35 + Math.min(1, intensity) * 65);

    for (const slug of area.slugs) {
      style[`--m-${slug}`] =
        `color-mix(in oklab, var(--plate-${musclePlate(group)}) ${percent}%, #3b3e45)`;
    }
  }

  return style as CSSProperties;
}

/** Full body, front and back. `intensityByGroup` goes from 0 to 1. */
export function BodyMap({
  className,
  intensityByGroup,
  label,
}: {
  className?: string;
  intensityByGroup: Record<string, number>;
  label: string;
}) {
  return (
    <div
      aria-label={label}
      className={cn("flex justify-center gap-2", className)}
      role="img"
      style={muscleStyle(intensityByGroup)}
    >
      {(["front", "back"] as const).map((side) => (
        <svg
          aria-hidden="true"
          className="h-full min-w-0"
          key={side}
          viewBox="40 85 645 1265"
        >
          <use href={`/body-map.svg#${side}`} />
        </svg>
      ))}
    </div>
  );
}

/** Close-up of one muscle: the thumbnail of an exercise. */
export function MuscleThumb({
  className,
  muscleGroup,
}: {
  className?: string;
  muscleGroup?: string;
}) {
  const area = findArea(muscleGroup);

  return (
    <span
      aria-hidden="true"
      className={cn(
        "block size-14 shrink-0 overflow-hidden rounded-tile bg-surface-2",
        className,
      )}
      style={area && muscleGroup ? muscleStyle({ [muscleGroup]: 1 }) : undefined}
    >
      <svg className="size-full" viewBox={area?.crop ?? "40 85 645 645"}>
        <use href={`/body-map.svg#${area?.side ?? "front"}`} />
      </svg>
    </span>
  );
}

/** Scales raw counts so the most trained muscle is fully lit. */
export function toIntensity(
  entries: Array<{ muscleGroup?: string; value: number }>,
) {
  const totals: Record<string, number> = {};

  for (const { muscleGroup, value } of entries) {
    if (muscleGroup) {
      totals[muscleGroup] = (totals[muscleGroup] ?? 0) + value;
    }
  }

  const max = Math.max(1, ...Object.values(totals));

  return Object.fromEntries(
    Object.entries(totals).map(([group, value]) => [group, value / max]),
  );
}
