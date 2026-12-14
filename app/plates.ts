/**
 * The color language of the app: weight plate colors say what is being trained.
 * See DESIGN.md, section 1.
 */
export type PlateColor = "red" | "blue" | "yellow" | "green" | "white";

type Family = Exclude<PlateColor, "green" | "white">;

const familyPatterns: Record<Family, RegExp> = {
  red: /\b(push|empurr\w*|peit\w*|chest|ombros?|delto\w*|shoulders?|triceps)\b/,
  blue: /\b(pull|pux\w*|costas?|back|dorsa\w*|biceps|trapezio|antebraco|forearms?)\b/,
  yellow:
    /\b(legs?|lower|pernas?|inferior\w*|quadriceps|quads?|posterior\w*|hamstrings?|gluteos?|glutes?|panturrilhas?|calves|calf|adutor\w*)\b/,
};

const mixedPattern =
  /\b(upper|superior\w*|full|corpo inteiro|corpo todo|mist[ao])\b/;

export const plateLabels: Record<PlateColor, string> = {
  red: "Empurrar",
  blue: "Puxar",
  yellow: "Pernas",
  green: "Misto",
  white: "Geral",
};

export function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

function plateFromText(value: string): PlateColor | null {
  const text = normalizeText(value);

  if (mixedPattern.test(text)) {
    return "green";
  }

  const families = (Object.keys(familyPatterns) as Family[]).filter((family) =>
    familyPatterns[family].test(text),
  );

  if (families.length > 1) {
    return "green";
  }

  return families[0] ?? null;
}

/** The workout name decides; the focus only answers when the name does not. */
export function workoutPlate(workout: {
  name: string;
  focus?: string;
}): PlateColor {
  return (
    plateFromText(workout.name) ?? plateFromText(workout.focus ?? "") ?? "white"
  );
}

export function musclePlate(muscleGroup?: string): PlateColor {
  return plateFromText(muscleGroup ?? "") ?? "white";
}

/** "Lower A" becomes "LA"; "Push" becomes "P". */
export function monogram(name: string) {
  return name
    .trim()
    .split(/[\s\-–/]+/)
    .filter((word) => /[\p{L}\p{N}]/u.test(word))
    .slice(0, 2)
    .map((word) => word[0]!.toUpperCase())
    .join("");
}

export const BARBELL_KG = 20;

const plateWeights = [25, 20, 15, 10, 5, 2.5, 1.25] as const;

export type PlateWeight = (typeof plateWeights)[number];

export function usesBarbell(equipment?: string) {
  return /^(barra|barbell)$/.test(normalizeText(equipment ?? "").trim());
}

/** Plates on each side of a 20 kg bar, heaviest first. */
export function platesPerSide(totalKg: number) {
  let remaining = Math.max(0, (totalKg - BARBELL_KG) / 2);
  const plates: PlateWeight[] = [];

  for (const weight of plateWeights) {
    while (remaining >= weight - 0.001) {
      plates.push(weight);
      remaining -= weight;
    }
  }

  return { plates, remainderKg: Math.round(remaining * 100) / 100 };
}

const accentedTerms: Record<string, string> = {
  abdomen: "Abdômen",
  biceps: "Bíceps",
  gluteo: "Glúteo",
  maquina: "Máquina",
  quadriceps: "Quadríceps",
  triceps: "Tríceps",
};

/** The catalog stores muscles and equipment without accents. */
export function displayTerm(term: string) {
  return accentedTerms[term.trim().toLowerCase()] ?? term;
}

const MAX_ENGRAVING = 12;

/** Text that fits the arc of a plate: the name, or as many words as fit. */
export function plateEngraving(name: string) {
  let text = "";

  for (const word of name.trim().split(/\s+/)) {
    const next = text ? `${text} ${word}` : word;

    if (next.length > MAX_ENGRAVING) {
      break;
    }

    text = next;
  }

  return text || name.trim().slice(0, MAX_ENGRAVING);
}
