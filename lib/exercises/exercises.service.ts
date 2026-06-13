import {
  and,
  asc,
  desc,
  eq,
  inArray,
  isNull,
  or,
  sql,
} from "drizzle-orm";

import { ApiError, unauthorizedError } from "@/lib/api/errors";
import { requireCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import {
  exercises,
  personalRecords,
  sessionExercises,
  userFavoriteExercises,
  workoutSessions,
  workoutSets,
  type ExerciseRow,
  type SessionExerciseRow,
  type SetType,
  type WorkoutSessionRow,
  type WorkoutSetRow,
} from "@/lib/db/schema";
import { dateLabel } from "@/lib/workouts/workout-templates/date-label";
import { isValidTrainingSet } from "@/lib/workouts/workout-templates/is-valid-training-set";
import { roundVolume } from "@/lib/workouts/workout-templates/round-volume";

import type {
  CreateExercisePayloadDto,
  ExerciseDto,
  ExerciseFiltersDto,
  ExerciseProgressQueryDto,
  ExerciseProgressResponseDto,
  ExerciseResponseDto,
  LastPerformanceResponseDto,
  ListExercisesQueryDto,
  ListExercisesResponseDto,
  SetExerciseFavoritePayloadDto,
} from "./dtos";

type AccessibleUser = Awaited<ReturnType<typeof requireCurrentUser>>;

type ExerciseSessionSummary = {
  sessionId: string;
  date: Date;
  setCount: number;
  mainSetType: SetType;
  bestSet: {
    loadKg: number;
    reps: number;
  };
  isPr: boolean;
  log?: string;
  volumeKg: number;
};

function exerciseNotFoundError(exerciseId: string) {
  return new ApiError({
    code: "EXERCISE_NOT_FOUND",
    message: "The requested exercise was not found.",
    status: 404,
    details: {
      exerciseId,
    },
  });
}

function containsInsensitive(column: unknown, value: string) {
  return sql`lower(${column}) like ${`%${value.toLowerCase()}%`}`;
}

function visibleExerciseCondition(userId: string) {
  return or(
    eq(exercises.source, "global"),
    and(eq(exercises.source, "custom"), eq(exercises.userId, userId)),
  )!;
}

function roundMetric(value: number) {
  return Math.round(value * 100) / 100;
}

function estimatedOneRmKg(loadKg: number, reps: number) {
  if (loadKg <= 0 || reps <= 0) {
    return 0;
  }

  return roundMetric(loadKg * (1 + reps / 30));
}

function uniqueSortedStrings(values: Array<string | null | undefined>) {
  return [...new Set(values.filter((value): value is string => Boolean(value)))]
    .sort((left, right) => left.localeCompare(right));
}

function sessionDate(session: WorkoutSessionRow) {
  return session.finishedAt ?? session.startedAt;
}

function combineLogs(logs: Array<string | null>) {
  const uniqueLogs = [
    ...new Set(
      logs
        .map((log) => log?.trim())
        .filter((log): log is string => Boolean(log)),
    ),
  ];

  if (!uniqueLogs.length) {
    return undefined;
  }

  return uniqueLogs.join("\n\n");
}

export function toExerciseDto(
  exercise: ExerciseRow,
  isFavorite: boolean,
): ExerciseDto {
  return {
    id: exercise.id,
    name: exercise.name,
    muscleGroup: exercise.muscleGroup,
    equipment: exercise.equipment,
    movementPattern: exercise.movementPattern ?? undefined,
    source: exercise.source,
    isFavorite,
  };
}

export function buildExerciseFilters(
  exerciseRows: ExerciseRow[],
): ExerciseFiltersDto {
  return {
    muscleGroups: uniqueSortedStrings(
      exerciseRows.map((exercise) => exercise.muscleGroup),
    ),
    equipment: uniqueSortedStrings(
      exerciseRows.map((exercise) => exercise.equipment),
    ),
    movementPatterns: uniqueSortedStrings(
      exerciseRows.map((exercise) => exercise.movementPattern),
    ),
  };
}

export function pickPerformanceSet(sets: WorkoutSetRow[]) {
  const completedSets = sets.filter((set) => set.completed);

  if (!completedSets.length) {
    return null;
  }

  const validSets = completedSets.filter(isValidTrainingSet);
  const candidates = validSets.length ? validSets : completedSets;

  return [...candidates].sort((left, right) => {
    if (right.loadKg !== left.loadKg) {
      return right.loadKg - left.loadKg;
    }

    if (right.reps !== left.reps) {
      return right.reps - left.reps;
    }

    return right.order - left.order;
  })[0]!;
}

export function buildExerciseProgressSummaries(params: {
  sessions: WorkoutSessionRow[];
  sessionExercises: SessionExerciseRow[];
  sets: WorkoutSetRow[];
  prSessionIds: Set<string>;
  now?: Date;
}) {
  const now = params.now ?? new Date();
  const sessionById = new Map(
    params.sessions.map((session) => [session.id, session]),
  );
  const setsBySessionExerciseId = new Map<string, WorkoutSetRow[]>();

  for (const set of params.sets) {
    const current =
      setsBySessionExerciseId.get(set.sessionExerciseId) ?? [];

    current.push(set);
    setsBySessionExerciseId.set(set.sessionExerciseId, current);
  }

  const sessionExercisesBySessionId = new Map<
    string,
    SessionExerciseRow[]
  >();

  for (const sessionExercise of params.sessionExercises) {
    const current =
      sessionExercisesBySessionId.get(sessionExercise.sessionId) ?? [];

    current.push(sessionExercise);
    sessionExercisesBySessionId.set(sessionExercise.sessionId, current);
  }

  const summaries: ExerciseSessionSummary[] = [];

  for (const session of params.sessions) {
    const matchingSessionExercises =
      sessionExercisesBySessionId.get(session.id) ?? [];

    if (!matchingSessionExercises.length) {
      continue;
    }

    const completedSets = matchingSessionExercises.flatMap(
      (sessionExercise) =>
        (setsBySessionExerciseId.get(sessionExercise.id) ?? []).filter(
          (set) => set.completed,
        ),
    );

    if (!completedSets.length) {
      continue;
    }

    const bestSet = pickPerformanceSet(completedSets);

    if (!bestSet) {
      continue;
    }

    const validSets = completedSets.filter(isValidTrainingSet);

    summaries.push({
      sessionId: session.id,
      date: sessionDate(session),
      setCount: completedSets.length,
      mainSetType: bestSet.type,
      bestSet: {
        loadKg: bestSet.loadKg,
        reps: bestSet.reps,
      },
      isPr: params.prSessionIds.has(session.id),
      log: combineLogs(
        matchingSessionExercises.map((sessionExercise) => sessionExercise.log),
      ),
      volumeKg: roundVolume(
        validSets.reduce((total, set) => total + set.loadKg * set.reps, 0),
      ),
    });
  }

  const history = [...summaries].sort(
    (left, right) => right.date.getTime() - left.date.getTime(),
  );
  const chart = [...summaries].sort(
    (left, right) => left.date.getTime() - right.date.getTime(),
  );

  return {
    chart,
    history,
    toHistoryDto(summary: ExerciseSessionSummary) {
      return {
        sessionId: summary.sessionId,
        date: summary.date.toISOString(),
        dateLabel: dateLabel(summary.date, now),
        setCount: summary.setCount,
        mainSetType: summary.mainSetType,
        bestSet: summary.bestSet,
        isPr: summary.isPr,
        log: summary.log,
      };
    },
  };
}

export async function requireExerciseUser() {
  const user = await requireCurrentUser();

  if (!user) {
    throw unauthorizedError();
  }

  return user;
}

async function fetchFavoriteExerciseIds(
  userId: string,
  exerciseIds: string[],
) {
  if (!exerciseIds.length) {
    return new Set<string>();
  }

  const rows = await db
    .select({
      exerciseId: userFavoriteExercises.exerciseId,
    })
    .from(userFavoriteExercises)
    .where(
      and(
        eq(userFavoriteExercises.userId, userId),
        inArray(userFavoriteExercises.exerciseId, exerciseIds),
      ),
    );

  return new Set(rows.map((row) => row.exerciseId));
}

async function fetchAccessibleExerciseOrThrow(
  user: NonNullable<AccessibleUser>,
  exerciseId: string,
) {
  const [exercise] = await db
    .select()
    .from(exercises)
    .where(
      and(
        eq(exercises.id, exerciseId),
        visibleExerciseCondition(user.id),
      ),
    )
    .limit(1);

  if (!exercise) {
    throw exerciseNotFoundError(exerciseId);
  }

  return exercise;
}

async function fetchCompletedSessionsForUser(userId: string) {
  return db
    .select()
    .from(workoutSessions)
    .where(
      and(
        eq(workoutSessions.userId, userId),
        eq(workoutSessions.status, "completed"),
      ),
    )
    .orderBy(desc(workoutSessions.finishedAt), desc(workoutSessions.startedAt));
}

export async function listExercises(
  query: ListExercisesQueryDto,
): Promise<ListExercisesResponseDto> {
  const user = await requireExerciseUser();
  const visibleFilters = [
    visibleExerciseCondition(user.id),
    isNull(exercises.archivedAt),
  ];

  const listFilters = [...visibleFilters];

  if (query.q) {
    listFilters.push(
      or(
        containsInsensitive(exercises.name, query.q),
        containsInsensitive(exercises.muscleGroup, query.q),
        containsInsensitive(exercises.equipment, query.q),
        containsInsensitive(exercises.movementPattern, query.q),
      )!,
    );
  }

  if (query.muscleGroup) {
    listFilters.push(eq(exercises.muscleGroup, query.muscleGroup));
  }

  if (query.equipment) {
    listFilters.push(eq(exercises.equipment, query.equipment));
  }

  if (query.movementPattern) {
    listFilters.push(eq(exercises.movementPattern, query.movementPattern));
  }

  const [visibleExerciseRows, listedExerciseRows] = await Promise.all([
    db
      .select()
      .from(exercises)
      .where(and(...visibleFilters))
      .orderBy(asc(exercises.name)),
    db
      .select()
      .from(exercises)
      .where(and(...listFilters))
      .orderBy(asc(exercises.name)),
  ]);
  const favoriteExerciseIds = await fetchFavoriteExerciseIds(
    user.id,
    listedExerciseRows.map((exercise) => exercise.id),
  );
  const mappedExercises = listedExerciseRows
    .map((exercise) =>
      toExerciseDto(exercise, favoriteExerciseIds.has(exercise.id)),
    )
    .filter((exercise) => {
      if (query.favorite === undefined) {
        return true;
      }

      return exercise.isFavorite === query.favorite;
    });

  return {
    exercises: mappedExercises,
    filters: buildExerciseFilters(visibleExerciseRows),
  };
}

export async function createExercise(
  payload: CreateExercisePayloadDto,
): Promise<ExerciseResponseDto> {
  const user = await requireExerciseUser();
  const [exercise] = await db
    .insert(exercises)
    .values({
      ...payload,
      source: "custom",
      userId: user.id,
    })
    .returning();

  return {
    exercise: toExerciseDto(exercise, false),
  };
}

export async function getExercise(
  exerciseId: string,
): Promise<ExerciseResponseDto> {
  const user = await requireExerciseUser();
  const exercise = await fetchAccessibleExerciseOrThrow(user, exerciseId);
  const favoriteExerciseIds = await fetchFavoriteExerciseIds(user.id, [
    exercise.id,
  ]);

  return {
    exercise: toExerciseDto(exercise, favoriteExerciseIds.has(exercise.id)),
  };
}

export async function setExerciseFavorite(
  exerciseId: string,
  payload: SetExerciseFavoritePayloadDto,
): Promise<ExerciseResponseDto> {
  const user = await requireExerciseUser();
  const exercise = await fetchAccessibleExerciseOrThrow(user, exerciseId);

  if (payload.favorite) {
    await db
      .insert(userFavoriteExercises)
      .values({
        userId: user.id,
        exerciseId: exercise.id,
      })
      .onConflictDoNothing();
  } else {
    await db
      .delete(userFavoriteExercises)
      .where(
        and(
          eq(userFavoriteExercises.userId, user.id),
          eq(userFavoriteExercises.exerciseId, exercise.id),
        ),
      );
  }

  return {
    exercise: toExerciseDto(exercise, payload.favorite),
  };
}

export async function getExerciseLastPerformance(
  exerciseId: string,
): Promise<LastPerformanceResponseDto> {
  const user = await requireExerciseUser();

  await fetchAccessibleExerciseOrThrow(user, exerciseId);

  const sessions = await fetchCompletedSessionsForUser(user.id);

  if (!sessions.length) {
    return {
      exerciseId,
      lastPerformance: null,
    };
  }

  const sessionIds = sessions.map((session) => session.id);
  const matchingSessionExercises = await db
    .select()
    .from(sessionExercises)
    .where(
      and(
        eq(sessionExercises.exerciseId, exerciseId),
        inArray(sessionExercises.sessionId, sessionIds),
      ),
    );
  const sessionExercisesBySessionId = new Map<
    string,
    SessionExerciseRow[]
  >();

  for (const sessionExercise of matchingSessionExercises) {
    const current =
      sessionExercisesBySessionId.get(sessionExercise.sessionId) ?? [];

    current.push(sessionExercise);
    sessionExercisesBySessionId.set(sessionExercise.sessionId, current);
  }

  const latestSession = sessions.find((session) =>
    sessionExercisesBySessionId.has(session.id),
  );

  if (!latestSession) {
    return {
      exerciseId,
      lastPerformance: null,
    };
  }

  const latestSessionExercises =
    sessionExercisesBySessionId.get(latestSession.id) ?? [];
  const sessionExerciseIds = latestSessionExercises.map(
    (sessionExercise) => sessionExercise.id,
  );
  const setRows = sessionExerciseIds.length
    ? await db
        .select()
        .from(workoutSets)
        .where(inArray(workoutSets.sessionExerciseId, sessionExerciseIds))
    : [];
  const bestSet = pickPerformanceSet(setRows);

  if (!bestSet) {
    return {
      exerciseId,
      lastPerformance: null,
    };
  }

  return {
    exerciseId,
    lastPerformance: {
      sessionId: latestSession.id,
      sessionDate: sessionDate(latestSession).toISOString(),
      setType: bestSet.type,
      loadKg: bestSet.loadKg,
      reps: bestSet.reps,
      log: combineLogs(
        latestSessionExercises.map((sessionExercise) => sessionExercise.log),
      ),
    },
  };
}

export async function getExerciseProgress(
  exerciseId: string,
  query: ExerciseProgressQueryDto,
): Promise<ExerciseProgressResponseDto> {
  const user = await requireExerciseUser();
  const now = new Date();
  const exercise = await fetchAccessibleExerciseOrThrow(user, exerciseId);
  const favoriteExerciseIds = await fetchFavoriteExerciseIds(user.id, [
    exercise.id,
  ]);
  const sessions = await fetchCompletedSessionsForUser(user.id);

  if (!sessions.length) {
    return {
      exercise: toExerciseDto(exercise, favoriteExerciseIds.has(exercise.id)),
      metrics: {
        bestLoadKg: 0,
        estimatedOneRmKg: 0,
        lastVolumeKg: 0,
      },
      chart: [],
      history: [],
    };
  }

  const sessionIds = sessions.map((session) => session.id);
  const matchingSessionExercises = await db
    .select()
    .from(sessionExercises)
    .where(
      and(
        eq(sessionExercises.exerciseId, exerciseId),
        inArray(sessionExercises.sessionId, sessionIds),
      ),
    );

  if (!matchingSessionExercises.length) {
    return {
      exercise: toExerciseDto(exercise, favoriteExerciseIds.has(exercise.id)),
      metrics: {
        bestLoadKg: 0,
        estimatedOneRmKg: 0,
        lastVolumeKg: 0,
      },
      chart: [],
      history: [],
    };
  }

  const sessionExerciseIds = matchingSessionExercises.map(
    (sessionExercise) => sessionExercise.id,
  );
  const [setRows, prRows] = await Promise.all([
    db
      .select()
      .from(workoutSets)
      .where(inArray(workoutSets.sessionExerciseId, sessionExerciseIds)),
    db
      .select({
        sessionId: personalRecords.sessionId,
      })
      .from(personalRecords)
      .where(
        and(
          eq(personalRecords.userId, user.id),
          eq(personalRecords.exerciseId, exerciseId),
          inArray(personalRecords.sessionId, sessionIds),
        ),
      ),
  ]);
  const progress = buildExerciseProgressSummaries({
    sessions,
    sessionExercises: matchingSessionExercises,
    sets: setRows,
    prSessionIds: new Set(
      prRows
        .map((row) => row.sessionId)
        .filter((sessionId): sessionId is string => Boolean(sessionId)),
    ),
    now,
  });
  const chartSummaries = progress.chart;
  const historySummaries = progress.history;
  const bestLoadKg = historySummaries.reduce(
    (currentBest, summary) =>
      Math.max(currentBest, summary.bestSet.loadKg),
    0,
  );
  const bestEstimatedOneRmKg = historySummaries.reduce(
    (currentBest, summary) =>
      Math.max(
        currentBest,
        estimatedOneRmKg(summary.bestSet.loadKg, summary.bestSet.reps),
      ),
    0,
  );
  const lastVolumeKg = historySummaries[0]?.volumeKg ?? 0;

  return {
    exercise: toExerciseDto(exercise, favoriteExerciseIds.has(exercise.id)),
    metrics: {
      bestLoadKg: roundMetric(bestLoadKg),
      estimatedOneRmKg: roundMetric(bestEstimatedOneRmKg),
      lastVolumeKg: roundMetric(lastVolumeKg),
    },
    chart: chartSummaries.map((summary) => ({
      date: summary.date.toISOString(),
      label: dateLabel(summary.date, now),
      ...(query.metric === "volume"
        ? { volumeKg: summary.volumeKg }
        : { loadKg: summary.bestSet.loadKg }),
    })),
    history: historySummaries.map(progress.toHistoryDto),
  };
}
