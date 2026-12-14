/**
 * Calendar helpers in the user's time zone. The app is used in Brazil, but the
 * server may run in UTC, where a workout finished at 21:30 already belongs to
 * the next day.
 */
export const TIME_ZONE = "America/Sao_Paulo";

const partsFormat = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  hour: "numeric",
  hourCycle: "h23",
  minute: "numeric",
  month: "numeric",
  second: "numeric",
  timeZone: TIME_ZONE,
  year: "numeric",
});

const dateLabelFormat = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "short",
  timeZone: TIME_ZONE,
  weekday: "short",
});

function zonedParts(date: Date) {
  const values = Object.fromEntries(
    partsFormat.formatToParts(date).map(({ type, value }) => [type, +value]),
  );

  return {
    day: values.day!,
    hour: values.hour!,
    minute: values.minute!,
    month: values.month! - 1,
    second: values.second!,
    year: values.year!,
  };
}

/** Midnight of a local day. Days and months out of range roll over. */
function localMidnight(year: number, month: number, day: number) {
  const utc = Date.UTC(year, month, day);
  const local = zonedParts(new Date(utc));
  const offset =
    Date.UTC(
      local.year,
      local.month,
      local.day,
      local.hour,
      local.minute,
      local.second,
    ) - utc;

  return new Date(utc - offset);
}

/** Midnight of the day that is `days` away from `date`. */
export function startOfDay(date: Date, days = 0) {
  const { day, month, year } = zonedParts(date);

  return localMidnight(year, month, day + days);
}

/** Monday is the first day of the week. */
export function startOfWeek(date: Date) {
  return startOfDay(date, -((weekday(date) + 6) % 7));
}

/** First day of the month that is `months` away from `date`. */
export function startOfMonth(date: Date, months = 0) {
  const { month, year } = zonedParts(date);

  return localMidnight(year, month + months, 1);
}

/** 0 is Sunday. */
export function weekday(date: Date) {
  const { day, month, year } = zonedParts(date);

  return new Date(Date.UTC(year, month, day)).getUTCDay();
}

/** `09/12` */
export function dayMonth(date: Date) {
  const { day, month } = zonedParts(date);

  return [day, month + 1].map((part) => String(part).padStart(2, "0")).join("/");
}

/** "Hoje", "Ontem" or "qua, 09 de dez" */
export function dateLabel(date: Date, now: Date) {
  const day = startOfDay(date).getTime();

  if (day === startOfDay(now).getTime()) {
    return "Hoje";
  }

  if (day === startOfDay(now, -1).getTime()) {
    return "Ontem";
  }

  return dateLabelFormat.format(date).replaceAll(".", "");
}
