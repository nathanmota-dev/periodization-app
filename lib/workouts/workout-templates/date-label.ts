function startOfDay(date: Date) {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    0,
    0,
    0,
    0,
  );
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function dateLabel(date: Date, now: Date) {
  const dateStart = startOfDay(date).getTime();
  const todayStart = startOfDay(now).getTime();

  if (dateStart === todayStart) {
    return "Hoje";
  }

  if (dateStart === addDays(startOfDay(now), -1).getTime()) {
    return "Ontem";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    weekday: "short",
  })
    .format(date)
    .replaceAll(".", "");
}
