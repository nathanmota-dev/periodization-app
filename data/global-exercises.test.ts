import { describe, expect, it } from "vitest";
import { z } from "zod";

import catalog from "./global-exercises.json";

const muscleGroups = [
  "Peito",
  "Ombro",
  "Triceps",
  "Biceps",
  "Costas",
  "Quadriceps",
  "Posterior",
  "Gluteo",
  "Panturrilha",
  "Abdomen",
] as const;

const exercisePayloadSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    muscleGroup: z.enum(muscleGroups),
    equipment: z.string().trim().min(1).max(120),
    movementPattern: z.string().trim().min(1).max(120).optional(),
  })
  .strict();

const catalogSchema = z.array(exercisePayloadSchema).min(1);

function normalizeName(name: string) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

describe("global exercise catalog", () => {
  it("contains valid unique payloads for every target muscle group", () => {
    const exercises = catalogSchema.parse(catalog);
    const normalizedNames = exercises.map((exercise) =>
      normalizeName(exercise.name),
    );
    const includedGroups = new Set(
      exercises.map((exercise) => exercise.muscleGroup),
    );

    expect(new Set(normalizedNames).size).toBe(exercises.length);
    expect(includedGroups).toEqual(new Set(muscleGroups));
  });
});
