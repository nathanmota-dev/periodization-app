import {
  and,
  asc,
  desc,
  eq,
  inArray,
  isNull,
} from "drizzle-orm";

import { ApiError } from "@/lib/api/errors";
import { startOfMonth } from "@/lib/dates";
import { db } from "@/lib/db";
import {
  exercises,
  personalRecords,
  sessionExercises,
  templateExercises,
  workoutSessions,
  workoutSets,
  type PersonalRecordRow,
  type SessionExerciseRow,
  type SetType,
  type WorkoutSessionRow,
  type WorkoutSetRow,
} from "@/lib/db/schema";
import { dateLabel, sessionCompletedAt } from "@/lib/workouts/workout-templates/dates";
import { fetchSessionStats } from "@/lib/workouts/workout-templates/session-stats";
import { fetchTemplateOrThrow } from "@/lib/workouts/workout-templates/template-queries";
import { isValidTrainingSet } from "@/lib/workouts/workout-templates/is-valid-training-set";
import { roundVolume } from "@/lib/workouts/workout-templates/round-volume";

import type {
  ActiveWorkoutSessionResponseDto,
  CancelWorkoutSessionResponseDto,
  CreateWorkoutSessionPayloadDto,
  CreateWorkoutSetPayloadDto,
  DeleteWorkoutSetResponseDto,
  ExercisePlanDto,
  FinishWorkoutSessionResponseDto,
  ListWorkoutSessionsQueryDto,
  ListWorkoutSessionsResponseDto,
  PersonalRecordDto,
  PreviousPerformanceDto,
  RepeatWorkoutSetResponseDto,
  SessionExerciseDto,
  SessionExerciseResponseDto,
  SessionSummaryDto,
  UpdateSessionExerciseLogPayloadDto,
  UpdateWorkoutSessionPayloadDto,
  UpdateWorkoutSetPayloadDto,
  WorkoutSessionDto,
  WorkoutSessionResponseDto,
  WorkoutSetDto,
  WorkoutSetResponseDto,
} from "./dtos";
import { requireWorkoutUser } from "./workout-templates/auth";

type SessionBundle = {
  session: WorkoutSessionRow;
  sessionExercises: SessionExerciseRow[];
  sets: WorkoutSetRow[];
  prs: PersonalRecordRow[];
};

type ExercisePerformanceMetrics = {
  totalSets: number;
  validSetCount: number;
  volumeKg: number;
  bestLoadKg: number;
  bestReps: number;
  bestEstimatedOneRmKg: number;
  bestLoadSet?: WorkoutSetRow;
  bestRepsSet?: WorkoutSetRow;
  bestEstimatedSet?: WorkoutSetRow;
};

function workoutSessionNotFoundError(sessionId: string) {
  return new ApiError({
    code: "WORKOUT_SESSION_NOT_FOUND",
    message: "The requested workout session was not found.",
    status: 404,
    details: {
      sessionId,
    },
  });
}

function sessionExerciseNotFoundError(sessionExerciseId: string) {
  return new ApiError({
    code: "SESSION_EXERCISE_NOT_FOUND",
    message: "The requested session exercise was not found.",
    status: 404,
    details: {
      sessionExerciseId,
    },
  });
}

function workoutSetNotFoundError(setId: string) {
  return new ApiError({
    code: "WORKOUT_SET_NOT_FOUND",
    message: "The requested workout set was not found.",
    status: 404,
    details: {
      setId,
    },
  });
}

function workoutSessionAlreadyInProgressError(activeSessionId: string) {
  return new ApiError({
    code: "WORKOUT_SESSION_ALREADY_IN_PROGRESS",
    message: "You already have an in-progress workout session.",
    status: 409,
    details: {
      activeSessionId,
    },
  });
}

function workoutSessionNotInProgressError(
  sessionId: string,
  status: WorkoutSessionRow["status"],
) {
  return new ApiError({
    code: "WORKOUT_SESSION_NOT_IN_PROGRESS",
    message: "Only in-progress workout sessions can be modified.",
    status: 409,
    details: {
      sessionId,
      status,
    },
  });
}

function invalidCurrentExerciseOrderError(
  sessionId: string,
  currentExerciseOrder: number,
) {
  return new ApiError({
    code: "INVALID_CURRENT_EXERCISE_ORDER",
    message: "The provided current exercise order does not exist in this session.",
    status: 422,
    details: {
      sessionId,
      currentExerciseOrder,
    },
  });
}

function noPreviousWorkoutSetError(sessionExerciseId: string) {
  return new ApiError({
    code: "PREVIOUS_WORKOUT_SET_NOT_FOUND",
    message: "There is no previous set to repeat for this exercise.",
    status: 404,
    details: {
      sessionExerciseId,
    },
  });
}

function safeTemplateId(session: WorkoutSessionRow) {
  return session.templateId ?? "";
}

function safeExerciseId(sessionExercise: SessionExerciseRow) {
  return sessionExercise.exerciseId ?? "";
}

function hasExerciseId(
  sessionExercise: SessionExerciseRow,
): sessionExercise is SessionExerciseRow & { exerciseId: string } {
  return Boolean(sessionExercise.exerciseId);
}

function estimateOneRmKg(loadKg: number, reps: number) {
  if (loadKg <= 0 || reps <= 0) {
    return 0;
  }

  return Math.round(loadKg * (1 + reps / 30) * 100) / 100;
}

function durationSecondsForSession(
  session: WorkoutSessionRow,
  fallbackFinishedAt?: Date,
) {
  if (session.durationSeconds !== null) {
    return session.durationSeconds;
  }

  const finishedAt = session.finishedAt ?? fallbackFinishedAt;

  if (!finishedAt) {
    return undefined;
  }

  return Math.max(
    0,
    Math.round((finishedAt.getTime() - session.startedAt.getTime()) / 1000),
  );
}

function durationMinutesForSession(session: WorkoutSessionRow) {
  const durationSeconds = durationSecondsForSession(session);

  if (durationSeconds === undefined) {
    return 0;
  }

  return Math.max(0, Math.round(durationSeconds / 60));
}

function countsForVolume(type: SetType) {
  return [
    "top_set",
    "back_off",
    "normal",
    "drop_set",
    "rest_pause",
    "failure",
  ].includes(type);
}

function toWorkoutSetDto(set: WorkoutSetRow): WorkoutSetDto {
  return {
    id: set.id,
    order: set.order,
    type: set.type,
    loadKg: set.loadKg,
    reps: set.reps,
    completed: set.completed,
    countsForVolume: countsForVolume(set.type),
    completedAt: set.completedAt?.toISOString() ?? undefined,
  };
}

function toPersonalRecordDto(pr: PersonalRecordRow): PersonalRecordDto {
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

function pickPerformanceSet(sets: WorkoutSetRow[]) {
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

function groupSetsBySessionExerciseId(sets: WorkoutSetRow[]) {
  const setsBySessionExerciseId = new Map<string, WorkoutSetRow[]>();

  for (const set of sets) {
    const current = setsBySessionExerciseId.get(set.sessionExerciseId) ?? [];

    current.push(set);
    setsBySessionExerciseId.set(set.sessionExerciseId, current);
  }

  for (const value of setsBySessionExerciseId.values()) {
    value.sort((left, right) => left.order - right.order);
  }

  return setsBySessionExerciseId;
}

function buildExerciseMetrics(sets: WorkoutSetRow[]): ExercisePerformanceMetrics {
  const validSets = sets.filter(isValidTrainingSet);
  const metrics: ExercisePerformanceMetrics = {
    totalSets: sets.length,
    validSetCount: validSets.length,
    volumeKg: roundVolume(
      validSets.reduce((total, set) => total + set.loadKg * set.reps, 0),
    ),
    bestLoadKg: 0,
    bestReps: 0,
    bestEstimatedOneRmKg: 0,
  };

  for (const set of validSets) {
    if (
      !metrics.bestLoadSet ||
      set.loadKg > metrics.bestLoadSet.loadKg ||
      (set.loadKg === metrics.bestLoadSet.loadKg &&
        set.reps > metrics.bestLoadSet.reps)
    ) {
      metrics.bestLoadSet = set;
      metrics.bestLoadKg = set.loadKg;
    }

    if (
      !metrics.bestRepsSet ||
      set.reps > metrics.bestRepsSet.reps ||
      (set.reps === metrics.bestRepsSet.reps &&
        set.loadKg > metrics.bestRepsSet.loadKg)
    ) {
      metrics.bestRepsSet = set;
      metrics.bestReps = set.reps;
    }

    const estimatedOneRmKg = estimateOneRmKg(set.loadKg, set.reps);

    if (
      !metrics.bestEstimatedSet ||
      estimatedOneRmKg > metrics.bestEstimatedOneRmKg ||
      (estimatedOneRmKg === metrics.bestEstimatedOneRmKg &&
        set.loadKg > metrics.bestEstimatedSet.loadKg)
    ) {
      metrics.bestEstimatedSet = set;
      metrics.bestEstimatedOneRmKg = estimatedOneRmKg;
    }
  }

  return metrics;
}

function buildSessionSummary(
  sets: WorkoutSetRow[],
  prCount: number,
): SessionSummaryDto {
  const validSets = sets.filter(isValidTrainingSet);

  return {
    totalSets: sets.length,
    validSetCount: validSets.length,
    volumeKg: roundVolume(
      validSets.reduce((total, set) => total + set.loadKg * set.reps, 0),
    ),
    prCount,
  };
}

async function fetchLatestInProgressSession(userId: string) {
  const [activeSession] = await db
    .select()
    .from(workoutSessions)
    .where(
      and(
        eq(workoutSessions.userId, userId),
        eq(workoutSessions.status, "in_progress"),
      ),
    )
    .orderBy(desc(workoutSessions.startedAt))
    .limit(1);

  return activeSession ?? null;
}

async function fetchSessionOrThrow(userId: string, sessionId: string) {
  const [session] = await db
    .select()
    .from(workoutSessions)
    .where(
      and(
        eq(workoutSessions.id, sessionId),
        eq(workoutSessions.userId, userId),
      ),
    )
    .limit(1);

  if (!session) {
    throw workoutSessionNotFoundError(sessionId);
  }

  return session;
}

async function assertSessionInProgress(userId: string, sessionId: string) {
  const session = await fetchSessionOrThrow(userId, sessionId);

  if (session.status !== "in_progress") {
    throw workoutSessionNotInProgressError(sessionId, session.status);
  }

  return session;
}

async function fetchSessionExerciseOrThrow(
  sessionId: string,
  sessionExerciseId: string,
) {
  const [sessionExercise] = await db
    .select()
    .from(sessionExercises)
    .where(
      and(
        eq(sessionExercises.id, sessionExerciseId),
        eq(sessionExercises.sessionId, sessionId),
      ),
    )
    .limit(1);

  if (!sessionExercise) {
    throw sessionExerciseNotFoundError(sessionExerciseId);
  }

  return sessionExercise;
}

async function fetchSessionBundleOrThrow(
  userId: string,
  sessionId: string,
): Promise<SessionBundle> {
  const session = await fetchSessionOrThrow(userId, sessionId);
  const sessionExerciseRows = await db
    .select()
    .from(sessionExercises)
    .where(eq(sessionExercises.sessionId, session.id))
    .orderBy(asc(sessionExercises.order));
  const sessionExerciseIds = sessionExerciseRows.map(
    (sessionExercise) => sessionExercise.id,
  );
  const setRows = sessionExerciseIds.length
    ? await db
        .select()
        .from(workoutSets)
        .where(inArray(workoutSets.sessionExerciseId, sessionExerciseIds))
        .orderBy(asc(workoutSets.order))
    : [];
  const prRows = await db
    .select()
    .from(personalRecords)
    .where(eq(personalRecords.sessionId, session.id));

  return {
    session,
    sessionExercises: sessionExerciseRows,
    sets: setRows,
    prs: prRows,
  };
}

async function fetchPreviousPerformanceMap(
  userId: string,
  session: WorkoutSessionRow,
  sessionExerciseRows: SessionExerciseRow[],
) {
  const exerciseIds = [
    ...new Set(
      sessionExerciseRows
        .map((sessionExercise) => sessionExercise.exerciseId)
        .filter((exerciseId): exerciseId is string => Boolean(exerciseId)),
    ),
  ];
  const previousPerformanceByExerciseId = new Map<
    string,
    PreviousPerformanceDto
  >();

  if (!exerciseIds.length) {
    return previousPerformanceByExerciseId;
  }

  const completedSessions = await db
    .select()
    .from(workoutSessions)
    .where(
      and(
        eq(workoutSessions.userId, userId),
        eq(workoutSessions.status, "completed"),
      ),
    )
    .orderBy(desc(workoutSessions.finishedAt), desc(workoutSessions.startedAt));
  const priorSessions = completedSessions.filter(
    (candidate) =>
      candidate.id !== session.id &&
      sessionCompletedAt(candidate).getTime() < session.startedAt.getTime(),
  );

  if (!priorSessions.length) {
    return previousPerformanceByExerciseId;
  }

  const sessionIds = priorSessions.map((candidate) => candidate.id);
  const sessionRank = new Map(
    priorSessions.map((candidate, index) => [candidate.id, index]),
  );
  const priorSessionExercises = (
    await db
      .select()
      .from(sessionExercises)
      .where(inArray(sessionExercises.sessionId, sessionIds))
  )
    .filter(hasExerciseId)
    .filter((sessionExercise) =>
      exerciseIds.includes(sessionExercise.exerciseId),
    );
  const latestExerciseByExerciseId = new Map<string, SessionExerciseRow>();

  for (const sessionExercise of priorSessionExercises) {
    if (!sessionExercise.exerciseId) {
      continue;
    }

    const current = latestExerciseByExerciseId.get(sessionExercise.exerciseId);

    if (!current) {
      latestExerciseByExerciseId.set(sessionExercise.exerciseId, sessionExercise);
      continue;
    }

    const currentRank = sessionRank.get(current.sessionId) ?? Number.MAX_SAFE_INTEGER;
    const nextRank =
      sessionRank.get(sessionExercise.sessionId) ?? Number.MAX_SAFE_INTEGER;

    if (
      nextRank < currentRank ||
      (nextRank === currentRank && sessionExercise.order < current.order)
    ) {
      latestExerciseByExerciseId.set(sessionExercise.exerciseId, sessionExercise);
    }
  }

  const chosenSessionExercises = [...latestExerciseByExerciseId.values()];
  const chosenSessionExerciseIds = chosenSessionExercises.map(
    (sessionExercise) => sessionExercise.id,
  );

  if (!chosenSessionExerciseIds.length) {
    return previousPerformanceByExerciseId;
  }

  const chosenSetRows = await db
    .select()
    .from(workoutSets)
    .where(inArray(workoutSets.sessionExerciseId, chosenSessionExerciseIds))
    .orderBy(asc(workoutSets.order));
  const chosenSetsBySessionExerciseId =
    groupSetsBySessionExerciseId(chosenSetRows);
  const chosenSessionById = new Map(
    priorSessions.map((candidate) => [candidate.id, candidate]),
  );

  for (const chosenSessionExercise of chosenSessionExercises) {
    if (!chosenSessionExercise.exerciseId) {
      continue;
    }

    const bestSet = pickPerformanceSet(
      chosenSetsBySessionExerciseId.get(chosenSessionExercise.id) ?? [],
    );
    const chosenSession = chosenSessionById.get(chosenSessionExercise.sessionId);

    if (!bestSet || !chosenSession) {
      continue;
    }

    previousPerformanceByExerciseId.set(chosenSessionExercise.exerciseId, {
      loadKg: bestSet.loadKg,
      reps: bestSet.reps,
      setType: bestSet.type,
      sessionDate: sessionCompletedAt(chosenSession).toISOString(),
      log: chosenSessionExercise.log ?? undefined,
    });
  }

  return previousPerformanceByExerciseId;
}

/** Only a running workout needs its plan. */
async function fetchPlanByExerciseId(session: WorkoutSessionRow) {
  if (session.status !== "in_progress" || !session.templateId) {
    return new Map<string, ExercisePlanDto>();
  }

  const rows = await db
    .select()
    .from(templateExercises)
    .where(eq(templateExercises.templateId, session.templateId));

  return new Map<string, ExercisePlanDto>(
    rows.map((row) => [
      row.exerciseId,
      {
        plannedSets: row.plannedSets,
        targetRepRange: { min: row.targetRepMin, max: row.targetRepMax },
        restSeconds: row.restSeconds,
        note: row.note ?? undefined,
      },
    ]),
  );
}

async function toWorkoutSessionDto(
  userId: string,
  bundle: SessionBundle,
): Promise<WorkoutSessionDto> {
  const previousPerformanceByExerciseId = await fetchPreviousPerformanceMap(
    userId,
    bundle.session,
    bundle.sessionExercises,
  );
  const planByExerciseId = await fetchPlanByExerciseId(bundle.session);
  const setsBySessionExerciseId = groupSetsBySessionExerciseId(bundle.sets);

  return {
    id: bundle.session.id,
    templateId: safeTemplateId(bundle.session),
    templateName: bundle.session.templateName,
    focus: bundle.session.focus,
    status: bundle.session.status,
    startedAt: bundle.session.startedAt.toISOString(),
    finishedAt: bundle.session.finishedAt?.toISOString() ?? undefined,
    durationSeconds:
      durationSecondsForSession(
        bundle.session,
        bundle.session.finishedAt ?? undefined,
      ) ??
      undefined,
    currentExerciseOrder: bundle.session.currentExerciseOrder ?? undefined,
    exercises: bundle.sessionExercises.map((sessionExercise) => ({
      id: sessionExercise.id,
      exerciseId: safeExerciseId(sessionExercise),
      exerciseName: sessionExercise.exerciseName,
      muscleGroup: sessionExercise.muscleGroup,
      equipment: sessionExercise.equipment,
      order: sessionExercise.order,
      log: sessionExercise.log ?? undefined,
      previousPerformance: sessionExercise.exerciseId
        ? previousPerformanceByExerciseId.get(sessionExercise.exerciseId)
        : undefined,
      plan: sessionExercise.exerciseId
        ? planByExerciseId.get(sessionExercise.exerciseId)
        : undefined,
      sets: (setsBySessionExerciseId.get(sessionExercise.id) ?? []).map(
        toWorkoutSetDto,
      ),
    })),
    summary: buildSessionSummary(bundle.sets, bundle.prs.length),
  };
}

async function toSessionExerciseDto(
  userId: string,
  bundle: SessionBundle,
  sessionExerciseId: string,
): Promise<SessionExerciseDto> {
  const sessionDto = await toWorkoutSessionDto(userId, bundle);
  const sessionExercise = sessionDto.exercises.find(
    (exercise) => exercise.id === sessionExerciseId,
  );

  if (!sessionExercise) {
    throw sessionExerciseNotFoundError(sessionExerciseId);
  }

  return sessionExercise;
}

async function fetchSessionSummary(sessionId: string) {
  const sessionExerciseRows = await db
    .select()
    .from(sessionExercises)
    .where(eq(sessionExercises.sessionId, sessionId));
  const sessionExerciseIds = sessionExerciseRows.map(
    (sessionExercise) => sessionExercise.id,
  );
  const sets = sessionExerciseIds.length
    ? await db
        .select()
        .from(workoutSets)
        .where(inArray(workoutSets.sessionExerciseId, sessionExerciseIds))
    : [];

  return buildSessionSummary(sets, 0);
}

async function fetchHistoricalMetricsByExerciseId(
  userId: string,
  exerciseIds: string[],
  excludedSessionId: string,
) {
  const metricsByExerciseId = new Map<string, ExercisePerformanceMetrics>();
  const uniqueExerciseIds = [...new Set(exerciseIds)];

  if (!uniqueExerciseIds.length) {
    return metricsByExerciseId;
  }

  const completedSessions = await db
    .select()
    .from(workoutSessions)
    .where(
      and(
        eq(workoutSessions.userId, userId),
        eq(workoutSessions.status, "completed"),
      ),
    );
  const completedSessionIds = completedSessions
    .filter((session) => session.id !== excludedSessionId)
    .map((session) => session.id);

  if (!completedSessionIds.length) {
    return metricsByExerciseId;
  }

  const historicalSessionExercises = (
    await db
      .select()
      .from(sessionExercises)
      .where(inArray(sessionExercises.sessionId, completedSessionIds))
  )
    .filter(hasExerciseId)
    .filter((sessionExercise) =>
      uniqueExerciseIds.includes(sessionExercise.exerciseId),
    );
  const historicalSessionExerciseIds = historicalSessionExercises.map(
    (sessionExercise) => sessionExercise.id,
  );

  if (!historicalSessionExerciseIds.length) {
    return metricsByExerciseId;
  }

  const historicalSets = await db
    .select()
    .from(workoutSets)
    .where(inArray(workoutSets.sessionExerciseId, historicalSessionExerciseIds));
  const setsBySessionExerciseId = groupSetsBySessionExerciseId(historicalSets);

  for (const sessionExercise of historicalSessionExercises) {
    if (!sessionExercise.exerciseId) {
      continue;
    }

    const nextMetrics = buildExerciseMetrics(
      setsBySessionExerciseId.get(sessionExercise.id) ?? [],
    );
    const currentMetrics = metricsByExerciseId.get(sessionExercise.exerciseId) ?? {
      totalSets: 0,
      validSetCount: 0,
      volumeKg: 0,
      bestLoadKg: 0,
      bestReps: 0,
      bestEstimatedOneRmKg: 0,
    };

    currentMetrics.bestLoadKg = Math.max(
      currentMetrics.bestLoadKg,
      nextMetrics.bestLoadKg,
    );
    currentMetrics.bestReps = Math.max(
      currentMetrics.bestReps,
      nextMetrics.bestReps,
    );
    currentMetrics.bestEstimatedOneRmKg = Math.max(
      currentMetrics.bestEstimatedOneRmKg,
      nextMetrics.bestEstimatedOneRmKg,
    );
    currentMetrics.volumeKg = Math.max(
      currentMetrics.volumeKg,
      nextMetrics.volumeKg,
    );
    metricsByExerciseId.set(sessionExercise.exerciseId, currentMetrics);
  }

  return metricsByExerciseId;
}

function buildPrInsertRow(params: {
  userId: string;
  sessionId: string;
  sessionExercise: SessionExerciseRow;
  exerciseName: string;
  type: PersonalRecordRow["type"];
  achievedAt: Date;
  loadKg?: number;
  reps?: number;
  volumeKg?: number;
  estimatedOneRmKg?: number;
}) {
  return {
    userId: params.userId,
    sessionId: params.sessionId,
    sessionExerciseId: params.sessionExercise.id,
    exerciseId: params.sessionExercise.exerciseId,
    exerciseName: params.exerciseName,
    type: params.type,
    loadKg: params.loadKg,
    reps: params.reps,
    volumeKg: params.volumeKg,
    estimatedOneRmKg: params.estimatedOneRmKg,
    achievedAt: params.achievedAt,
  };
}

async function buildFinishResponse(params: {
  userId: string;
  sessionId: string;
}) {
  const bundle = await fetchSessionBundleOrThrow(params.userId, params.sessionId);
  const sessionDto = await toWorkoutSessionDto(params.userId, bundle);
  const setsBySessionExerciseId = groupSetsBySessionExerciseId(bundle.sets);
  const prsBySessionExerciseId = new Map<string, PersonalRecordRow[]>();

  for (const pr of bundle.prs) {
    if (!pr.sessionExerciseId) {
      continue;
    }

    const current = prsBySessionExerciseId.get(pr.sessionExerciseId) ?? [];

    current.push(pr);
    prsBySessionExerciseId.set(pr.sessionExerciseId, current);
  }

  return {
    session: sessionDto,
    summaryByExercise: bundle.sessionExercises.map((sessionExercise) => {
      const exerciseSets = setsBySessionExerciseId.get(sessionExercise.id) ?? [];

      return {
        sessionExerciseId: sessionExercise.id,
        exerciseId: safeExerciseId(sessionExercise),
        exerciseName: sessionExercise.exerciseName,
        totalSets: exerciseSets.length,
        validSetCount: exerciseSets.filter(isValidTrainingSet).length,
        prCount: (prsBySessionExerciseId.get(sessionExercise.id) ?? []).length,
      };
    }),
    prs: bundle.prs
      .sort(
        (left, right) =>
          left.achievedAt.getTime() - right.achievedAt.getTime(),
      )
      .map(toPersonalRecordDto),
  } satisfies FinishWorkoutSessionResponseDto;
}

export async function createWorkoutSession(
  payload: CreateWorkoutSessionPayloadDto,
): Promise<WorkoutSessionResponseDto> {
  const user = await requireWorkoutUser();
  const activeSession = await fetchLatestInProgressSession(user.id);

  if (activeSession) {
    throw workoutSessionAlreadyInProgressError(activeSession.id);
  }

  const template = await fetchTemplateOrThrow(user.id, payload.templateId);
  const templateExerciseRows = await db
    .select()
    .from(templateExercises)
    .where(eq(templateExercises.templateId, template.id))
    .orderBy(asc(templateExercises.order));
  const exerciseIds = templateExerciseRows.map(
    (templateExercise) => templateExercise.exerciseId,
  );
  const exerciseRows = exerciseIds.length
    ? await db
        .select()
        .from(exercises)
        .where(
          and(
            inArray(exercises.id, exerciseIds),
            isNull(exercises.archivedAt),
          ),
        )
    : [];
  const exerciseById = new Map(
    exerciseRows.map((exercise) => [exercise.id, exercise]),
  );
  const now = new Date();
  const [createdSession] = await db.transaction(async (tx) => {
    const [session] = await tx
      .insert(workoutSessions)
      .values({
        userId: user.id,
        templateId: template.id,
        templateName: template.name,
        focus: template.focus,
        status: "in_progress",
        startedAt: now,
        currentExerciseOrder: templateExerciseRows[0]?.order ?? null,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    if (templateExerciseRows.length) {
      await tx.insert(sessionExercises).values(
        templateExerciseRows.map((templateExercise) => {
          const exercise = exerciseById.get(templateExercise.exerciseId);

          if (!exercise) {
            throw new ApiError({
              code: "EXERCISE_NOT_FOUND",
              message: "One of the template exercises is no longer available.",
              status: 404,
              details: {
                exerciseId: templateExercise.exerciseId,
              },
            });
          }

          return {
            sessionId: session.id,
            exerciseId: exercise.id,
            exerciseName: exercise.name,
            muscleGroup: exercise.muscleGroup,
            equipment: exercise.equipment,
            order: templateExercise.order,
            createdAt: now,
            updatedAt: now,
          };
        }),
      );
    }

    return [session];
  });
  const bundle = await fetchSessionBundleOrThrow(user.id, createdSession.id);

  return {
    session: await toWorkoutSessionDto(user.id, bundle),
  };
}

export async function getActiveWorkoutSession(): Promise<ActiveWorkoutSessionResponseDto> {
  const user = await requireWorkoutUser();
  const activeSession = await fetchLatestInProgressSession(user.id);

  if (!activeSession) {
    return {
      session: null,
    };
  }

  const bundle = await fetchSessionBundleOrThrow(user.id, activeSession.id);

  return {
    session: await toWorkoutSessionDto(user.id, bundle),
  };
}

export async function updateWorkoutSession(
  sessionId: string,
  payload: UpdateWorkoutSessionPayloadDto,
): Promise<WorkoutSessionResponseDto> {
  const user = await requireWorkoutUser();
  const session = await assertSessionInProgress(user.id, sessionId);

  if (payload.currentExerciseOrder !== undefined) {
    const [matchingExercise] = await db
      .select({ id: sessionExercises.id })
      .from(sessionExercises)
      .where(
        and(
          eq(sessionExercises.sessionId, sessionId),
          eq(sessionExercises.order, payload.currentExerciseOrder),
        ),
      )
      .limit(1);

    if (!matchingExercise) {
      throw invalidCurrentExerciseOrderError(
        sessionId,
        payload.currentExerciseOrder,
      );
    }
  }

  const now = new Date();

  await db
    .update(workoutSessions)
    .set({
      currentExerciseOrder:
        payload.currentExerciseOrder ?? session.currentExerciseOrder,
      updatedAt: now,
    })
    .where(eq(workoutSessions.id, sessionId));

  const bundle = await fetchSessionBundleOrThrow(user.id, sessionId);

  return {
    session: await toWorkoutSessionDto(user.id, bundle),
  };
}

export async function finishWorkoutSession(
  sessionId: string,
): Promise<FinishWorkoutSessionResponseDto> {
  const user = await requireWorkoutUser();
  const session = await assertSessionInProgress(user.id, sessionId);
  const bundle = await fetchSessionBundleOrThrow(user.id, sessionId);
  const now = new Date();
  const achievedAt = now;
  const exerciseIds = [
    ...new Set(
      bundle.sessionExercises
        .map((sessionExercise) => sessionExercise.exerciseId)
        .filter((exerciseId): exerciseId is string => Boolean(exerciseId)),
    ),
  ];
  const historicalMetricsByExerciseId = await fetchHistoricalMetricsByExerciseId(
    user.id,
    exerciseIds,
    sessionId,
  );
  const setsBySessionExerciseId = groupSetsBySessionExerciseId(bundle.sets);
  const prInsertRows: Array<
    ReturnType<typeof buildPrInsertRow>
  > = [];

  for (const sessionExercise of bundle.sessionExercises) {
    if (!sessionExercise.exerciseId) {
      continue;
    }

    const currentMetrics = buildExerciseMetrics(
      setsBySessionExerciseId.get(sessionExercise.id) ?? [],
    );
    const historicalMetrics =
      historicalMetricsByExerciseId.get(sessionExercise.exerciseId) ?? {
        totalSets: 0,
        validSetCount: 0,
        volumeKg: 0,
        bestLoadKg: 0,
        bestReps: 0,
        bestEstimatedOneRmKg: 0,
      };

    // The first time sets the reference. Beating nothing is not a record.
    if (historicalMetrics.bestReps === 0) {
      continue;
    }

    if (
      currentMetrics.bestLoadSet &&
      currentMetrics.bestLoadKg > historicalMetrics.bestLoadKg
    ) {
      prInsertRows.push(
        buildPrInsertRow({
          userId: user.id,
          sessionId,
          sessionExercise,
          exerciseName: sessionExercise.exerciseName,
          type: "load",
          achievedAt,
          loadKg: currentMetrics.bestLoadSet.loadKg,
          reps: currentMetrics.bestLoadSet.reps,
        }),
      );
    }

    if (
      currentMetrics.bestRepsSet &&
      currentMetrics.bestReps > historicalMetrics.bestReps
    ) {
      prInsertRows.push(
        buildPrInsertRow({
          userId: user.id,
          sessionId,
          sessionExercise,
          exerciseName: sessionExercise.exerciseName,
          type: "reps",
          achievedAt,
          loadKg: currentMetrics.bestRepsSet.loadKg,
          reps: currentMetrics.bestRepsSet.reps,
        }),
      );
    }

    if (
      currentMetrics.bestEstimatedSet &&
      currentMetrics.bestEstimatedOneRmKg >
        historicalMetrics.bestEstimatedOneRmKg
    ) {
      prInsertRows.push(
        buildPrInsertRow({
          userId: user.id,
          sessionId,
          sessionExercise,
          exerciseName: sessionExercise.exerciseName,
          type: "estimated_1rm",
          achievedAt,
          loadKg: currentMetrics.bestEstimatedSet.loadKg,
          reps: currentMetrics.bestEstimatedSet.reps,
          estimatedOneRmKg: currentMetrics.bestEstimatedOneRmKg,
        }),
      );
    }

    if (
      currentMetrics.volumeKg > 0 &&
      currentMetrics.volumeKg > historicalMetrics.volumeKg
    ) {
      prInsertRows.push(
        buildPrInsertRow({
          userId: user.id,
          sessionId,
          sessionExercise,
          exerciseName: sessionExercise.exerciseName,
          type: "volume",
          achievedAt,
          volumeKg: currentMetrics.volumeKg,
        }),
      );
    }
  }

  await db.transaction(async (tx) => {
    await tx
      .update(workoutSessions)
      .set({
        status: "completed",
        finishedAt: now,
        durationSeconds: Math.max(
          0,
          Math.round((now.getTime() - session.startedAt.getTime()) / 1000),
        ),
        updatedAt: now,
      })
      .where(eq(workoutSessions.id, sessionId));

    if (prInsertRows.length) {
      await tx.insert(personalRecords).values(prInsertRows);
    }
  });

  return buildFinishResponse({
    userId: user.id,
    sessionId,
  });
}

export async function cancelWorkoutSession(
  sessionId: string,
): Promise<CancelWorkoutSessionResponseDto> {
  const user = await requireWorkoutUser();
  const session = await assertSessionInProgress(user.id, sessionId);
  const now = new Date();

  await db
    .update(workoutSessions)
    .set({
      status: "cancelled",
      finishedAt: now,
      durationSeconds: Math.max(
        0,
        Math.round((now.getTime() - session.startedAt.getTime()) / 1000),
      ),
      updatedAt: now,
    })
    .where(eq(workoutSessions.id, sessionId));

  return {
    success: true,
  };
}

export async function updateSessionExerciseLog(
  sessionId: string,
  sessionExerciseId: string,
  payload: UpdateSessionExerciseLogPayloadDto,
): Promise<SessionExerciseResponseDto> {
  const user = await requireWorkoutUser();

  await assertSessionInProgress(user.id, sessionId);
  await fetchSessionExerciseOrThrow(sessionId, sessionExerciseId);

  await db
    .update(sessionExercises)
    .set({
      log: payload.log || null,
      updatedAt: new Date(),
    })
    .where(eq(sessionExercises.id, sessionExerciseId));

  const bundle = await fetchSessionBundleOrThrow(user.id, sessionId);

  return {
    sessionExercise: await toSessionExerciseDto(
      user.id,
      bundle,
      sessionExerciseId,
    ),
  };
}

export async function addWorkoutSet(
  sessionId: string,
  sessionExerciseId: string,
  payload: CreateWorkoutSetPayloadDto,
): Promise<WorkoutSetResponseDto> {
  const user = await requireWorkoutUser();

  await assertSessionInProgress(user.id, sessionId);
  await fetchSessionExerciseOrThrow(sessionId, sessionExerciseId);

  const [lastSet] = await db
    .select()
    .from(workoutSets)
    .where(eq(workoutSets.sessionExerciseId, sessionExerciseId))
    .orderBy(desc(workoutSets.order))
    .limit(1);
  const now = new Date();
  const [createdSet] = await db
    .insert(workoutSets)
    .values({
      sessionExerciseId,
      order: (lastSet?.order ?? -1) + 1,
      type: payload.type,
      loadKg: payload.loadKg,
      reps: payload.reps,
      completed: payload.completed ?? false,
      completedAt: payload.completed ? now : null,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  return {
    set: toWorkoutSetDto(createdSet),
    sessionSummary: await fetchSessionSummary(sessionId),
  };
}

export async function repeatPreviousWorkoutSet(
  sessionId: string,
  sessionExerciseId: string,
): Promise<RepeatWorkoutSetResponseDto> {
  const user = await requireWorkoutUser();

  await assertSessionInProgress(user.id, sessionId);
  await fetchSessionExerciseOrThrow(sessionId, sessionExerciseId);

  const [lastSet] = await db
    .select()
    .from(workoutSets)
    .where(eq(workoutSets.sessionExerciseId, sessionExerciseId))
    .orderBy(desc(workoutSets.order))
    .limit(1);

  if (!lastSet) {
    throw noPreviousWorkoutSetError(sessionExerciseId);
  }

  const now = new Date();
  const [createdSet] = await db
    .insert(workoutSets)
    .values({
      sessionExerciseId,
      order: lastSet.order + 1,
      type: lastSet.type,
      loadKg: lastSet.loadKg,
      reps: lastSet.reps,
      completed: false,
      completedAt: null,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  return {
    set: toWorkoutSetDto(createdSet),
  };
}

export async function updateWorkoutSet(
  setId: string,
  payload: UpdateWorkoutSetPayloadDto,
): Promise<WorkoutSetResponseDto> {
  const user = await requireWorkoutUser();
  const [set] = await db
    .select()
    .from(workoutSets)
    .where(eq(workoutSets.id, setId))
    .limit(1);

  if (!set) {
    throw workoutSetNotFoundError(setId);
  }

  const [sessionExercise] = await db
    .select()
    .from(sessionExercises)
    .where(eq(sessionExercises.id, set.sessionExerciseId))
    .limit(1);

  if (!sessionExercise) {
    throw workoutSetNotFoundError(setId);
  }

  const session = await assertSessionInProgress(user.id, sessionExercise.sessionId);
  const completed =
    payload.completed !== undefined ? payload.completed : set.completed;
  const now = new Date();
  const [updatedSet] = await db
    .update(workoutSets)
    .set({
      type: payload.type ?? set.type,
      loadKg: payload.loadKg ?? set.loadKg,
      reps: payload.reps ?? set.reps,
      completed,
      completedAt: completed
        ? payload.completed === true && !set.completed
          ? now
          : set.completedAt ?? now
        : null,
      updatedAt: now,
    })
    .where(eq(workoutSets.id, setId))
    .returning();

  return {
    set: toWorkoutSetDto(updatedSet),
    sessionSummary: await fetchSessionSummary(session.id),
  };
}

export async function deleteWorkoutSet(
  setId: string,
): Promise<DeleteWorkoutSetResponseDto> {
  const user = await requireWorkoutUser();
  const [set] = await db
    .select()
    .from(workoutSets)
    .where(eq(workoutSets.id, setId))
    .limit(1);

  if (!set) {
    throw workoutSetNotFoundError(setId);
  }

  const [sessionExercise] = await db
    .select()
    .from(sessionExercises)
    .where(eq(sessionExercises.id, set.sessionExerciseId))
    .limit(1);

  if (!sessionExercise) {
    throw workoutSetNotFoundError(setId);
  }

  const session = await assertSessionInProgress(user.id, sessionExercise.sessionId);

  await db.delete(workoutSets).where(eq(workoutSets.id, setId));

  return {
    success: true,
    sessionSummary: await fetchSessionSummary(session.id),
  };
}

function periodStart(period: ListWorkoutSessionsQueryDto["period"], now: Date) {
  switch (period) {
    case "7d":
      return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    case "30d":
      return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    case "month":
      return startOfMonth(now);
    case "all":
      return null;
  }
}

export async function listWorkoutSessions(
  query: ListWorkoutSessionsQueryDto,
): Promise<ListWorkoutSessionsResponseDto> {
  const user = await requireWorkoutUser();
  const sessions = await db
    .select()
    .from(workoutSessions)
    .where(
      and(
        eq(workoutSessions.userId, user.id),
        eq(workoutSessions.status, query.status ?? "completed"),
      ),
    )
    .orderBy(desc(workoutSessions.finishedAt), desc(workoutSessions.startedAt));
  const now = new Date();
  const start = periodStart(query.period, now);
  const filteredSessions = start
    ? sessions.filter(
        (session) => sessionCompletedAt(session).getTime() >= start.getTime(),
      )
    : sessions;
  const statsBySessionId = await fetchSessionStats(
    filteredSessions.map((session) => session.id),
  );

  return {
    summary: {
      workoutsInPeriod: filteredSessions.length,
      validSetsInPeriod: filteredSessions.reduce(
        (total, session) =>
          total + (statsBySessionId.get(session.id)?.validSetCount ?? 0),
        0,
      ),
      prsInPeriod: filteredSessions.reduce(
        (total, session) =>
          total + (statsBySessionId.get(session.id)?.prCount ?? 0),
        0,
      ),
    },
    sessions: filteredSessions.map((session) => {
      const completedAt = sessionCompletedAt(session);
      const stats = statsBySessionId.get(session.id) ?? {
        validSetCount: 0,
        volumeKg: 0,
        prCount: 0,
      };

      return {
        id: session.id,
        templateName: session.templateName,
        focus: session.focus,
        completedAt: completedAt.toISOString(),
        dateLabel: dateLabel(completedAt, now),
        durationMinutes: durationMinutesForSession(session),
        validSetCount: stats.validSetCount,
        prCount: stats.prCount,
      };
    }),
  };
}

export async function getWorkoutSession(
  sessionId: string,
): Promise<WorkoutSessionResponseDto> {
  const user = await requireWorkoutUser();
  const bundle = await fetchSessionBundleOrThrow(user.id, sessionId);

  return {
    session: await toWorkoutSessionDto(user.id, bundle),
  };
}
