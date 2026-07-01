import { and, asc, desc, eq, inArray, isNull } from "drizzle-orm";

import { unauthorizedError } from "@/lib/api/errors";
import { requireCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import {
  personalRecords,
  sessionExercises,
  templateExercises,
  workoutSessions,
  workoutSets,
  workoutTemplates,
  type PersonalRecordRow,
  type SessionExerciseRow,
  type SetType,
  type TemplateExerciseRow,
  type WorkoutSessionRow,
  type WorkoutSetRow,
  type WorkoutTemplateRow,
} from "@/lib/db/schema";
import {
  buildLastPerformedSessionByTemplateId,
  daysSince,
  workoutSessionPerformedAt,
} from "@/lib/workouts/workout-templates/last-performed";

import type {
  DashboardResponseDto,
  DashboardWorkoutDto,
  PrDto,
  StatsOverviewQueryDto,
  StatsOverviewResponseDto,
  StatsPeriod,
} from "./dtos";

const TARGET_WORKOUT_DAYS = 5;
const RECENT_WORKOUT_LIMIT = 3;
const VALID_SET_TYPES = new Set<SetType>([
  "top_set",
  "back_off",
  "normal",
  "drop_set",
  "rest_pause",
  "failure",
]);

type DashboardStatisticsData = {
  templates: WorkoutTemplateRow[];
  templateExercises: TemplateExerciseRow[];
  sessions: WorkoutSessionRow[];
  sessionExercises: SessionExerciseRow[];
  sets: WorkoutSetRow[];
  prs: PersonalRecordRow[];
};

type DateWindow = {
  start?: Date;
  end?: Date;
};

type PeriodWindow = DateWindow & {
  previousStart?: Date;
  previousEnd?: Date;
};

type DashboardStatisticsIndexes = {
  exerciseCountByTemplateId: Map<string, number>;
  prCountBySessionId: Map<string, number>;
  setCountBySessionId: Map<string, number>;
  validSetCountBySessionId: Map<string, number>;
};

function firstName(name: string) {
  return name.trim().split(/\s+/)[0] || "Atleta";
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function addMonths(date: Date, months: number) {
  const next = new Date(date);
  next.setMonth(next.getMonth() + months);
  return next;
}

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

function startOfWeek(date: Date) {
  const dayStart = startOfDay(date);
  const mondayOffset = (dayStart.getDay() + 6) % 7;
  return addDays(dayStart, -mondayOffset);
}

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1, 0, 0, 0, 0);
}

function sessionDate(session: WorkoutSessionRow) {
  return session.finishedAt ?? session.startedAt;
}

function compareSessionsDesc(
  left: WorkoutSessionRow,
  right: WorkoutSessionRow,
) {
  return sessionDate(right).getTime() - sessionDate(left).getTime();
}

function isWithinWindow(date: Date, window: DateWindow) {
  if (window.start && date < window.start) {
    return false;
  }

  if (window.end && date >= window.end) {
    return false;
  }

  return true;
}

function periodWindow(period: StatsPeriod, now: Date): PeriodWindow {
  if (period === "week") {
    const start = startOfWeek(now);
    const end = addDays(start, 7);

    return {
      start,
      end,
      previousStart: addDays(start, -7),
      previousEnd: start,
    };
  }

  if (period === "month") {
    const start = startOfMonth(now);
    const end = addMonths(start, 1);

    return {
      start,
      end,
      previousStart: addMonths(start, -1),
      previousEnd: start,
    };
  }

  return {};
}

export function isValidTrainingSet(set: WorkoutSetRow) {
  return set.completed && VALID_SET_TYPES.has(set.type);
}

function countBy<T, K>(rows: T[], keyForRow: (row: T) => K) {
  const counts = new Map<K, number>();

  for (const row of rows) {
    const key = keyForRow(row);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return counts;
}

function buildIndexes(
  data: DashboardStatisticsData,
): DashboardStatisticsIndexes {
  const exerciseCountByTemplateId = countBy(
    data.templateExercises,
    (templateExercise) => templateExercise.templateId,
  );
  const prCountBySessionId = new Map<string, number>();
  const sessionIdBySessionExerciseId = new Map<string, string>();
  const setCountBySessionId = new Map<string, number>();
  const validSetCountBySessionId = new Map<string, number>();

  for (const sessionExercise of data.sessionExercises) {
    sessionIdBySessionExerciseId.set(
      sessionExercise.id,
      sessionExercise.sessionId,
    );
  }

  for (const set of data.sets) {
    const sessionId = sessionIdBySessionExerciseId.get(set.sessionExerciseId);

    if (sessionId) {
      setCountBySessionId.set(
        sessionId,
        (setCountBySessionId.get(sessionId) ?? 0) + 1,
      );
    }

    if (!isValidTrainingSet(set)) {
      continue;
    }

    if (!sessionId) {
      continue;
    }

    validSetCountBySessionId.set(
      sessionId,
      (validSetCountBySessionId.get(sessionId) ?? 0) + 1,
    );
  }

  for (const pr of data.prs) {
    if (!pr.sessionId) {
      continue;
    }

    prCountBySessionId.set(
      pr.sessionId,
      (prCountBySessionId.get(pr.sessionId) ?? 0) + 1,
    );
  }

  return {
    exerciseCountByTemplateId,
    prCountBySessionId,
    setCountBySessionId,
    validSetCountBySessionId,
  };
}

function validSetCountForSessions(
  sessions: WorkoutSessionRow[],
  indexes: DashboardStatisticsIndexes,
) {
  return sessions.reduce(
    (total, session) =>
      total + (indexes.validSetCountBySessionId.get(session.id) ?? 0),
    0,
  );
}

function completedSessionsInWindow(
  sessions: WorkoutSessionRow[],
  window: DateWindow,
) {
  return sessions.filter(
    (session) =>
      session.status === "completed" &&
      isWithinWindow(sessionDate(session), window),
  );
}

function latestCompletedSessionForTemplate(
  templateId: string,
  sessions: WorkoutSessionRow[],
) {
  return sessions
    .filter(
      (session) =>
        session.status === "completed" && session.templateId === templateId,
    )
    .sort(compareSessionsDesc)[0];
}

function lastPerformedSessionsByTemplateId(
  data: DashboardStatisticsData,
  indexes: DashboardStatisticsIndexes,
) {
  return buildLastPerformedSessionByTemplateId(
    data.sessions,
    new Set(
      [...indexes.setCountBySessionId.entries()]
        .filter(([, setCount]) => setCount > 0)
        .map(([sessionId]) => sessionId),
    ),
  );
}

function toDashboardWorkoutDto(
  template: WorkoutTemplateRow,
  sessions: WorkoutSessionRow[],
  indexes: DashboardStatisticsIndexes,
  lastPerformedSession: WorkoutSessionRow | undefined,
  now: Date,
): DashboardWorkoutDto {
  const lastSession = latestCompletedSessionForTemplate(template.id, sessions);
  const lastPerformedAt = lastPerformedSession
    ? workoutSessionPerformedAt(lastPerformedSession)
    : undefined;

  return {
    templateId: template.id,
    slug: template.slug,
    name: template.name,
    focus: template.focus,
    exerciseCount: indexes.exerciseCountByTemplateId.get(template.id) ?? 0,
    lastValidSetCount: lastSession
      ? indexes.validSetCountBySessionId.get(lastSession.id) ?? 0
      : 0,
    ...(lastPerformedAt
      ? {
          lastPerformedAt: lastPerformedAt.toISOString(),
          lastPerformedLabel: dateLabel(lastPerformedAt, now),
          daysSinceLastPerformed: daysSince(lastPerformedAt, now),
        }
      : {}),
    estimatedDurationMinutes: template.estimatedDurationMinutes,
  };
}

function suggestedTemplate(
  data: DashboardStatisticsData,
  indexes: DashboardStatisticsIndexes,
): WorkoutTemplateRow | null {
  const lastPerformedByTemplateId = lastPerformedSessionsByTemplateId(
    data,
    indexes,
  );

  return (
    [...data.templates].sort((left, right) => {
      const leftLastSession = lastPerformedByTemplateId.get(left.id);
      const rightLastSession = lastPerformedByTemplateId.get(right.id);
      const leftTime = leftLastSession
        ? workoutSessionPerformedAt(leftLastSession).getTime()
        : 0;
      const rightTime = rightLastSession
        ? workoutSessionPerformedAt(rightLastSession).getTime()
        : 0;

      if (leftTime !== rightTime) {
        return leftTime - rightTime;
      }

      return left.createdAt.getTime() - right.createdAt.getTime();
    })[0] ?? null
  );
}

function dateLabel(date: Date, now: Date) {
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

function weekdayLabel(date: Date) {
  const labels = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sab"];
  return labels[date.getDay()] ?? "";
}

export function toPrDto(pr: PersonalRecordRow): PrDto {
  return {
    id: pr.id,
    exerciseId: pr.exerciseId ?? "",
    exerciseName: pr.exerciseName,
    type: pr.type,
    loadKg: pr.loadKg ?? undefined,
    reps: pr.reps ?? undefined,
    volumeKg: pr.volumeKg ?? undefined,
    estimatedOneRmKg: pr.estimatedOneRmKg ?? undefined,
    achievedAt: pr.achievedAt.toISOString(),
  };
}

async function requireStatisticsUser() {
  const user = await requireCurrentUser();

  if (!user) {
    throw unauthorizedError();
  }

  return user;
}

async function fetchDashboardStatisticsData(
  userId: string,
): Promise<DashboardStatisticsData> {
  const templates = await db
    .select()
    .from(workoutTemplates)
    .where(
      and(
        eq(workoutTemplates.userId, userId),
        isNull(workoutTemplates.archivedAt),
      ),
    )
    .orderBy(asc(workoutTemplates.createdAt));

  const templateIds = templates.map((template) => template.id);
  const templateExerciseRows = templateIds.length
    ? await db
        .select()
        .from(templateExercises)
        .where(inArray(templateExercises.templateId, templateIds))
    : [];

  const sessions = await db
    .select()
    .from(workoutSessions)
    .where(
      and(
        eq(workoutSessions.userId, userId),
        inArray(workoutSessions.status, ["completed", "in_progress"]),
      ),
    )
    .orderBy(desc(workoutSessions.finishedAt), desc(workoutSessions.startedAt));

  const sessionIds = sessions.map((session) => session.id);
  const sessionExerciseRows = sessionIds.length
    ? await db
        .select()
        .from(sessionExercises)
        .where(inArray(sessionExercises.sessionId, sessionIds))
    : [];

  const sessionExerciseIds = sessionExerciseRows.map(
    (sessionExercise) => sessionExercise.id,
  );
  const setRows = sessionExerciseIds.length
    ? await db
        .select()
        .from(workoutSets)
        .where(inArray(workoutSets.sessionExerciseId, sessionExerciseIds))
    : [];

  const prs = await db
    .select()
    .from(personalRecords)
    .where(eq(personalRecords.userId, userId))
    .orderBy(desc(personalRecords.achievedAt));

  return {
    templates,
    templateExercises: templateExerciseRows,
    sessions,
    sessionExercises: sessionExerciseRows,
    sets: setRows,
    prs,
  };
}

export async function getDashboard(
  now = new Date(),
): Promise<DashboardResponseDto> {
  const user = await requireStatisticsUser();
  const data = await fetchDashboardStatisticsData(user.id);
  const indexes = buildIndexes(data);
  const weekWindow = periodWindow("week", now);
  const weekSessions = completedSessionsInWindow(data.sessions, weekWindow);
  const todayTemplate = suggestedTemplate(data, indexes);
  const lastPerformedByTemplateId = lastPerformedSessionsByTemplateId(
    data,
    indexes,
  );
  const recentWorkouts = [...data.sessions]
    .filter((session) => session.status === "completed")
    .sort(compareSessionsDesc)
    .slice(0, RECENT_WORKOUT_LIMIT)
    .map((session) => ({
      sessionId: session.id,
      templateName: session.templateName,
      focus: session.focus,
      validSetCount: indexes.validSetCountBySessionId.get(session.id) ?? 0,
      dateLabel: dateLabel(sessionDate(session), now),
      prCount: indexes.prCountBySessionId.get(session.id) ?? 0,
    }));

  return {
    greetingName: firstName(user.name),
    todayWorkout: todayTemplate
      ? toDashboardWorkoutDto(
          todayTemplate,
          data.sessions,
          indexes,
          lastPerformedByTemplateId.get(todayTemplate.id),
          now,
        )
      : null,
    weekSummary: {
      workoutsCompleted: weekSessions.length,
      targetWorkoutDays: TARGET_WORKOUT_DAYS,
      validSets: validSetCountForSessions(weekSessions, indexes),
    },
    recentWorkouts,
  };
}

function chartBuckets(period: StatsPeriod, now: Date) {
  if (period === "week") {
    const start = startOfWeek(now);

    return Array.from({ length: 7 }, (_, index) => {
      const bucketStart = addDays(start, index);

      return {
        label: weekdayLabel(bucketStart),
        start: bucketStart,
        end: addDays(bucketStart, 1),
      };
    });
  }

  if (period === "month") {
    const monthStart = startOfMonth(now);
    const monthEnd = addMonths(monthStart, 1);
    const buckets: Array<{ label: string; start: Date; end: Date }> = [];
    let bucketStart = monthStart;

    while (bucketStart < monthEnd) {
      const bucketEnd = addDays(bucketStart, 7);
      buckets.push({
        label: `Sem ${buckets.length + 1}`,
        start: bucketStart,
        end: bucketEnd < monthEnd ? bucketEnd : monthEnd,
      });
      bucketStart = bucketEnd;
    }

    return buckets;
  }

  const currentWeekStart = startOfWeek(now);
  const firstWeekStart = addDays(currentWeekStart, -35);

  return Array.from({ length: 6 }, (_, index) => {
    const bucketStart = addDays(firstWeekStart, index * 7);

    return {
      label: `${String(bucketStart.getDate()).padStart(2, "0")}/${String(
        bucketStart.getMonth() + 1,
      ).padStart(2, "0")}`,
      start: bucketStart,
      end: addDays(bucketStart, 7),
    };
  });
}

function buildValidSetsChart(
  period: StatsPeriod,
  sessions: WorkoutSessionRow[],
  indexes: DashboardStatisticsIndexes,
  now: Date,
) {
  return chartBuckets(period, now).map((bucket) => ({
    label: bucket.label,
    validSetCount: validSetCountForSessions(
      completedSessionsInWindow(sessions, bucket),
      indexes,
    ),
  }));
}

function buildMuscleGroupDistribution(
  sessions: WorkoutSessionRow[],
  data: DashboardStatisticsData,
  indexes: DashboardStatisticsIndexes,
) {
  const sessionIds = new Set(sessions.map((session) => session.id));
  const sessionExerciseById = new Map(
    data.sessionExercises.map((sessionExercise) => [
      sessionExercise.id,
      sessionExercise,
    ]),
  );
  const countsByMuscleGroup = new Map<string, number>();

  for (const set of data.sets) {
    if (!isValidTrainingSet(set)) {
      continue;
    }

    const sessionExercise = sessionExerciseById.get(set.sessionExerciseId);

    if (!sessionExercise || !sessionIds.has(sessionExercise.sessionId)) {
      continue;
    }

    countsByMuscleGroup.set(
      sessionExercise.muscleGroup,
      (countsByMuscleGroup.get(sessionExercise.muscleGroup) ?? 0) + 1,
    );
  }

  const total = validSetCountForSessions(sessions, indexes);

  return [...countsByMuscleGroup.entries()]
    .sort(([leftName, leftCount], [rightName, rightCount]) => {
      if (leftCount !== rightCount) {
        return rightCount - leftCount;
      }

      return leftName.localeCompare(rightName);
    })
    .map(([muscleGroup, validSetCount]) => ({
      muscleGroup,
      percentage: total > 0 ? Math.round((validSetCount / total) * 100) : 0,
      validSetCount,
    }));
}

function changePercent(current: number, previous: number) {
  if (previous === 0) {
    return undefined;
  }

  return Math.round(((current - previous) / previous) * 100);
}

function recentPrInWindow(prs: PersonalRecordRow[], window: DateWindow) {
  return prs.find((pr) => isWithinWindow(pr.achievedAt, window)) ?? null;
}

export async function getStatsOverview(
  query: StatsOverviewQueryDto,
  now = new Date(),
): Promise<StatsOverviewResponseDto> {
  const user = await requireStatisticsUser();
  const data = await fetchDashboardStatisticsData(user.id);
  const indexes = buildIndexes(data);
  const window = periodWindow(query.period, now);
  const currentSessions = completedSessionsInWindow(data.sessions, window);
  const previousSessions =
    window.previousStart && window.previousEnd
      ? completedSessionsInWindow(data.sessions, {
          start: window.previousStart,
          end: window.previousEnd,
        })
      : [];
  const currentValidSetCount = validSetCountForSessions(
    currentSessions,
    indexes,
  );
  const previousValidSetCount = validSetCountForSessions(
    previousSessions,
    indexes,
  );
  const validSetChangePercent = changePercent(
    currentValidSetCount,
    previousValidSetCount,
  );
  const recentPr = recentPrInWindow(data.prs, window);

  return {
    period: query.period,
    frequency: {
      workoutsCompleted: currentSessions.length,
      targetWorkoutDays: TARGET_WORKOUT_DAYS,
    },
    validSets: {
      total: currentValidSetCount,
      ...(validSetChangePercent === undefined
        ? {}
        : { changePercent: validSetChangePercent }),
    },
    weeklyValidSetsChart: buildValidSetsChart(
      query.period,
      data.sessions,
      indexes,
      now,
    ),
    muscleGroupDistribution: buildMuscleGroupDistribution(
      currentSessions,
      data,
      indexes,
    ),
    recentPr: recentPr ? toPrDto(recentPr) : null,
  };
}
