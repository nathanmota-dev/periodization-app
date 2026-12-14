import { describe, expect, it } from "vitest";

import {
  displayTerm,
  monogram,
  musclePlate,
  plateEngraving,
  platesPerSide,
  usesBarbell,
  workoutPlate,
} from "./plates";

describe("workoutPlate", () => {
  it.each([
    [{ name: "Push", focus: "Peito, ombro e tríceps" }, "red"],
    [{ name: "Pull A", focus: "Costas e bíceps" }, "blue"],
    [{ name: "Lower A", focus: "Quadríceps" }, "yellow"],
    [{ name: "Upper B", focus: "Costas" }, "green"],
    [{ name: "Treino 1", focus: "Peito & Costas" }, "green"],
    [{ name: "Treino 2", focus: "Posterior e glúteo" }, "yellow"],
    [{ name: "Cardio", focus: "Esteira" }, "white"],
  ])("maps %o to %s", (workout, color) => {
    expect(workoutPlate(workout)).toBe(color);
  });
});

describe("musclePlate", () => {
  it.each([
    ["Peito", "red"],
    ["Triceps", "red"],
    ["Bíceps", "blue"],
    ["Quadriceps", "yellow"],
    ["Gluteo", "yellow"],
    ["Abdomen", "white"],
    [undefined, "white"],
  ])("maps %s to %s", (group, color) => {
    expect(musclePlate(group)).toBe(color);
  });
});

describe("platesPerSide", () => {
  it("loads the heaviest plates first", () => {
    expect(platesPerSide(105)).toEqual({
      plates: [25, 15, 2.5],
      remainderKg: 0,
    });
  });

  it("keeps the bar empty up to its own weight", () => {
    expect(platesPerSide(15)).toEqual({ plates: [], remainderKg: 0 });
  });

  it("reports what standard plates cannot cover", () => {
    expect(platesPerSide(21)).toEqual({ plates: [], remainderKg: 0.5 });
  });
});

describe("labels", () => {
  it("builds monograms", () => {
    expect(monogram("Lower A")).toBe("LA");
    expect(monogram("Push")).toBe("P");
    expect(monogram("Peito & Costas")).toBe("PC");
  });

  it("only treats the free bar as a barbell", () => {
    expect(usesBarbell("Barra")).toBe(true);
    expect(usesBarbell("Barra fixa")).toBe(false);
    expect(usesBarbell("Smith")).toBe(false);
  });
});

describe("displayTerm", () => {
  it("accents catalog terms and keeps the others", () => {
    expect(displayTerm("Gluteo")).toBe("Glúteo");
    expect(displayTerm("Maquina")).toBe("Máquina");
    expect(displayTerm("Peito")).toBe("Peito");
  });
});

describe("plateEngraving", () => {
  it.each([
    ["Lower A", "Lower A"],
    ["Perna em casa com elástico", "Perna em"],
    ["Superintensivo total", "Superintensi"],
  ])("fits %s in the arc", (name, text) => {
    expect(plateEngraving(name)).toBe(text);
  });
});
