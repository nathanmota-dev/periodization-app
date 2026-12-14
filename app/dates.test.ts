import { describe, expect, it } from "vitest";

import { dayKey, greeting, weekDays } from "./dates";

describe("dates", () => {
  it("uses the Brazilian day, not the UTC one", () => {
    expect(dayKey("2026-12-15T01:30:00.000Z")).toBe("2026-12-14");
  });

  it.each([
    ["2026-12-14T11:00:00.000Z", "Bom dia"],
    ["2026-12-14T16:00:00.000Z", "Boa tarde"],
    ["2026-12-14T23:00:00.000Z", "Boa noite"],
    ["2026-12-14T03:30:00.000Z", "Boa noite"],
  ])("greets at %s with %s", (date, text) => {
    expect(greeting(new Date(date))).toBe(text);
  });

  it("lists the week from Monday to Sunday across months", () => {
    const days = weekDays(new Date("2026-12-02T15:00:00.000Z"));

    expect(days.map(({ key }) => key)).toEqual([
      "2026-11-30",
      "2026-12-01",
      "2026-12-02",
      "2026-12-03",
      "2026-12-04",
      "2026-12-05",
      "2026-12-06",
    ]);
    expect(days.find(({ isToday }) => isToday)?.weekday).toBe("Qua");
  });
});
