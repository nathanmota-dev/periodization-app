import { describe, expect, it } from "vitest";

import {
  dateLabel,
  dayMonth,
  startOfDay,
  startOfMonth,
  startOfWeek,
  weekday,
} from "./dates";

// Sunday, 21:30 in São Paulo. Already Monday in UTC.
const sundayNight = new Date("2026-12-14T00:30:00.000Z");

describe("dates", () => {
  it("keeps a late workout on the local day", () => {
    expect(startOfDay(sundayNight).toISOString()).toBe(
      "2026-12-13T03:00:00.000Z",
    );
    expect(weekday(sundayNight)).toBe(0);
    expect(dayMonth(sundayNight)).toBe("13/12");
  });

  it("keeps a late Sunday workout in the week that is ending", () => {
    expect(startOfWeek(sundayNight).toISOString()).toBe(
      "2026-12-07T03:00:00.000Z",
    );
  });

  it("rolls months and years over", () => {
    const newYearNight = new Date("2027-01-01T01:00:00.000Z");

    expect(startOfMonth(newYearNight).toISOString()).toBe(
      "2026-12-01T03:00:00.000Z",
    );
    expect(startOfMonth(newYearNight, 1).toISOString()).toBe(
      "2027-01-01T03:00:00.000Z",
    );
    expect(startOfDay(newYearNight, 1).toISOString()).toBe(
      "2027-01-01T03:00:00.000Z",
    );
  });

  it("labels days from the local point of view", () => {
    const now = new Date("2026-12-14T12:00:00.000Z");

    expect(dateLabel(now, now)).toBe("Hoje");
    expect(dateLabel(sundayNight, now)).toBe("Ontem");
    expect(dateLabel(new Date("2026-12-10T01:00:00.000Z"), now)).toBe(
      "qua, 09 de dez",
    );
  });
});
