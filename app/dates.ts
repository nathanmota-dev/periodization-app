import { TIME_ZONE } from "@/lib/dates";

const dayKeyFormat = new Intl.DateTimeFormat("en-CA", {
  day: "2-digit",
  month: "2-digit",
  timeZone: TIME_ZONE,
  year: "numeric",
});

const hourFormat = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  hourCycle: "h23",
  timeZone: TIME_ZONE,
});

const weekdayLabels = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

/** `YYYY-MM-DD` of the day in the user's time zone. */
export function dayKey(date: Date | string) {
  return dayKeyFormat.format(new Date(date));
}

export function greeting(now: Date) {
  const hour = Number(hourFormat.format(now));

  if (hour >= 5 && hour < 12) {
    return "Bom dia";
  }

  return hour >= 12 && hour < 18 ? "Boa tarde" : "Boa noite";
}

/** Monday to Sunday of the current week. */
export function weekDays(now: Date) {
  const todayKey = dayKey(now);
  const today = new Date(`${todayKey}T12:00:00Z`);
  const mondayOffset = (today.getUTCDay() + 6) % 7;

  return weekdayLabels.map((weekday, index) => {
    const date = new Date(today);

    date.setUTCDate(today.getUTCDate() - mondayOffset + index);

    const key = date.toISOString().slice(0, 10);

    return { day: date.getUTCDate(), isToday: key === todayKey, key, weekday };
  });
}

const monthFormat = new Intl.DateTimeFormat("pt-BR", {
  month: "long",
  timeZone: TIME_ZONE,
  year: "numeric",
});

/** "Dezembro de 2026" */
export function monthLabel(date: Date | string) {
  const label = monthFormat.format(new Date(date));

  return label.charAt(0).toUpperCase() + label.slice(1);
}
