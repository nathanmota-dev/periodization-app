import { beforeEach, describe, expect, it, vi } from "vitest";

import type {
  ExerciseRow,
  SessionExerciseRow,
  WorkoutSessionRow,
  WorkoutSetRow,
} from "@/lib/db/schema";

const { dbMock, sessionMock } = vi.hoisted(() => ({
  dbMock: {
    select: vi.fn(),
    insert: vi.fn(),
    delete: vi.fn(),
  },
  sessionMock: {
    requireCurrentUser: vi.fn(),
  },
}));

vi.mock("@/lib/db", () => ({
  db: dbMock,
}));

vi.mock("@/lib/auth/session", () => sessionMock);

import {
  buildExerciseFilters,
  buildExerciseProgressSummaries,
  createExercise,
  getExerciseLastPerformance,
  getExerciseProgress,
  listExercises,
  pickPerformanceSet,
  requireExerciseUser,
  setExerciseFavorite,
  toExerciseDto,
} from "./exercises.service";

function makeExercise(overrides: Partial<ExerciseRow> = {}): ExerciseRow {
  return {
    id: "exercise_1",
    name: "Bench Press",
    muscleGroup: "Chest",
    equipment: "Barbell",
    movementPattern: "horizontal_push",
    source: "global",
    userId: null,
    archivedAt: null,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-02T00:00:00.000Z"),
    ...overrides,
  };
}

function makeSession(
  overrides: Partial<WorkoutSessionRow> = {},
): WorkoutSessionRow {
  return {
    id: "session_1",
    userId: "user_1",
    templateId: "template_1",
    templateName: "Push",
    focus: "Chest",
    status: "completed",
    startedAt: new Date("2026-01-10T12:00:00.000Z"),
    finishedAt: new Date("2026-01-10T13:00:00.000Z"),
    durationSeconds: 3600,
    currentExerciseOrder: 0,
    createdAt: new Date("2026-01-10T12:00:00.000Z"),
    updatedAt: new Date("2026-01-10T13:00:00.000Z"),
    ...overrides,
  };
}

function makeSessionExercise(
  overrides: Partial<SessionExerciseRow> = {},
): SessionExerciseRow {
  return {
    id: "session_exercise_1",
    sessionId: "session_1",
    exerciseId: "exercise_1",
    exerciseName: "Bench Press",
    muscleGroup: "Chest",
    equipment: "Barbell",
    order: 0,
    log: "Strong set.",
    createdAt: new Date("2026-01-10T12:00:00.000Z"),
    updatedAt: new Date("2026-01-10T13:00:00.000Z"),
    ...overrides,
  };
}

function makeSet(overrides: Partial<WorkoutSetRow> = {}): WorkoutSetRow {
  return {
    id: "set_1",
    sessionExerciseId: "session_exercise_1",
    order: 0,
    type: "normal",
    loadKg: 100,
    reps: 8,
    completed: true,
    completedAt: new Date("2026-01-10T12:10:00.000Z"),
    createdAt: new Date("2026-01-10T12:10:00.000Z"),
    updatedAt: new Date("2026-01-10T12:10:00.000Z"),
    ...overrides,
  };
}

function mockAuthenticatedUser() {
  sessionMock.requireCurrentUser.mockResolvedValue({
    id: "user_1",
    role: "user",
    name: "Nathan",
    initials: "N",
    image: null,
    email: "nathan@example.com",
    preferences: {
      loadUnit: "kg",
      theme: "dark",
      defaultRestSeconds: 90,
    },
  });
}

function mockSelectWhere(rows: unknown[]) {
  const where = vi.fn().mockResolvedValue(rows);
  const from = vi.fn(() => ({ where }));

  dbMock.select.mockReturnValueOnce({ from });

  return { from, where };
}

function mockSelectOrderBy(rows: unknown[]) {
  const orderBy = vi.fn().mockResolvedValue(rows);
  const where = vi.fn(() => ({ orderBy }));
  const from = vi.fn(() => ({ where }));

  dbMock.select.mockReturnValueOnce({ from });

  return { from, where, orderBy };
}

function mockSelectLimit(rows: unknown[]) {
  const limit = vi.fn().mockResolvedValue(rows);
  const where = vi.fn(() => ({ limit }));
  const from = vi.fn(() => ({ where }));

  dbMock.select.mockReturnValueOnce({ from });

  return { from, where, limit };
}

function mockInsertReturning(rows: unknown[]) {
  const returning = vi.fn().mockResolvedValue(rows);
  const values = vi.fn(() => ({ returning }));

  dbMock.insert.mockReturnValue({ values });

  return { values, returning };
}

function mockInsertDoNothing() {
  const onConflictDoNothing = vi.fn().mockResolvedValue(undefined);
  const values = vi.fn(() => ({ onConflictDoNothing }));

  dbMock.insert.mockReturnValue({ values });

  return { values, onConflictDoNothing };
}

function mockDeleteWhere(result: unknown = undefined) {
  const where = vi.fn().mockResolvedValue(result);

  dbMock.delete.mockReturnValue({ where });

  return { where };
}

describe("exercises.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("maps exercise rows and filter values", () => {
    expect(toExerciseDto(makeExercise(), true)).toEqual({
      id: "exercise_1",
      name: "Bench Press",
      muscleGroup: "Chest",
      equipment: "Barbell",
      movementPattern: "horizontal_push",
      source: "global",
      isFavorite: true,
    });

    expect(
      buildExerciseFilters([
        makeExercise(),
        makeExercise({
          id: "exercise_2",
          muscleGroup: "Back",
          equipment: "Cable",
          movementPattern: "horizontal_pull",
        }),
      ]),
    ).toEqual({
      muscleGroups: ["Back", "Chest"],
      equipment: ["Barbell", "Cable"],
      movementPatterns: ["horizontal_pull", "horizontal_push"],
    });
  });

  it("requires an authenticated user", async () => {
    sessionMock.requireCurrentUser.mockResolvedValue(null);

    await expect(requireExerciseUser()).rejects.toMatchObject({
      code: "AUTH_REQUIRED",
      status: 401,
    });
  });

  it("picks the best completed valid set", () => {
    expect(
      pickPerformanceSet([
        makeSet({
          id: "set_warmup",
          type: "warm_up",
          loadKg: 120,
          reps: 5,
        }),
        makeSet({
          id: "set_top",
          type: "top_set",
          loadKg: 100,
          reps: 8,
        }),
        makeSet({
          id: "set_backoff",
          type: "back_off",
          loadKg: 110,
          reps: 6,
        }),
      ]),
    ).toMatchObject({
      id: "set_backoff",
      type: "back_off",
      loadKg: 110,
      reps: 6,
    });
  });

  it("lists visible exercises and applies the favorite filter", async () => {
    mockAuthenticatedUser();
    mockSelectOrderBy([
      makeExercise(),
      makeExercise({
        id: "exercise_2",
        name: "Incline Press",
        source: "custom",
        userId: "user_1",
      }),
    ]);
    mockSelectOrderBy([
      makeExercise(),
      makeExercise({
        id: "exercise_2",
        name: "Incline Press",
        source: "custom",
        userId: "user_1",
      }),
    ]);
    mockSelectWhere([{ exerciseId: "exercise_2" }]);

    await expect(
      listExercises({
        favorite: true,
        q: undefined,
        muscleGroup: undefined,
        equipment: undefined,
        movementPattern: undefined,
      }),
    ).resolves.toEqual({
      exercises: [
        {
          id: "exercise_2",
          name: "Incline Press",
          muscleGroup: "Chest",
          equipment: "Barbell",
          movementPattern: "horizontal_push",
          source: "custom",
          isFavorite: true,
        },
      ],
      filters: {
        muscleGroups: ["Chest"],
        equipment: ["Barbell"],
        movementPatterns: ["horizontal_push"],
      },
    });
  });

  it("creates custom exercises owned by the authenticated user", async () => {
    mockAuthenticatedUser();
    const { values } = mockInsertReturning([
      makeExercise({
        source: "custom",
        userId: "user_1",
      }),
    ]);

    await expect(
      createExercise({
        name: "Bench Press",
        muscleGroup: "Chest",
        equipment: "Barbell",
        movementPattern: "horizontal_push",
      }),
    ).resolves.toMatchObject({
      exercise: {
        source: "custom",
        isFavorite: false,
      },
    });

    expect(values).toHaveBeenCalledWith({
      name: "Bench Press",
      muscleGroup: "Chest",
      equipment: "Barbell",
      movementPattern: "horizontal_push",
      source: "custom",
      userId: "user_1",
    });
  });

  it("adds and removes exercise favorites", async () => {
    mockAuthenticatedUser();
    mockSelectLimit([makeExercise()]);
    const { values, onConflictDoNothing } = mockInsertDoNothing();

    await expect(
      setExerciseFavorite("exercise_1", { favorite: true }),
    ).resolves.toMatchObject({
      exercise: {
        id: "exercise_1",
        isFavorite: true,
      },
    });

    expect(values).toHaveBeenCalledWith({
      userId: "user_1",
      exerciseId: "exercise_1",
    });
    expect(onConflictDoNothing).toHaveBeenCalledOnce();

    mockSelectLimit([makeExercise()]);
    const { where } = mockDeleteWhere();

    await expect(
      setExerciseFavorite("exercise_1", { favorite: false }),
    ).resolves.toMatchObject({
      exercise: {
        id: "exercise_1",
        isFavorite: false,
      },
    });

    expect(where).toHaveBeenCalledOnce();
  });

  it("returns the latest completed performance for an exercise", async () => {
    mockAuthenticatedUser();
    mockSelectLimit([makeExercise()]);
    mockSelectOrderBy([
      makeSession({
        id: "session_latest",
        finishedAt: new Date("2026-01-12T13:00:00.000Z"),
      }),
      makeSession({
        id: "session_older",
        finishedAt: new Date("2026-01-10T13:00:00.000Z"),
      }),
    ]);
    mockSelectWhere([
      makeSessionExercise({
        id: "session_exercise_latest",
        sessionId: "session_latest",
        log: "Tight setup.",
      }),
      makeSessionExercise({
        id: "session_exercise_older",
        sessionId: "session_older",
        log: "Older log.",
      }),
    ]);
    mockSelectWhere([
      makeSet({
        id: "warm_up",
        sessionExerciseId: "session_exercise_latest",
        type: "warm_up",
        loadKg: 120,
        reps: 5,
      }),
      makeSet({
        id: "top_set",
        sessionExerciseId: "session_exercise_latest",
        type: "top_set",
        loadKg: 100,
        reps: 8,
      }),
      makeSet({
        id: "back_off",
        sessionExerciseId: "session_exercise_latest",
        type: "back_off",
        loadKg: 105,
        reps: 6,
      }),
    ]);

    await expect(
      getExerciseLastPerformance("exercise_1"),
    ).resolves.toEqual({
      exerciseId: "exercise_1",
      lastPerformance: {
        sessionId: "session_latest",
        sessionDate: "2026-01-12T13:00:00.000Z",
        setType: "back_off",
        loadKg: 105,
        reps: 6,
        log: "Tight setup.",
      },
    });
  });

  it("builds exercise progress from completed sessions only", async () => {
    mockAuthenticatedUser();
    mockSelectLimit([makeExercise()]);
    mockSelectWhere([{ exerciseId: "exercise_1" }]);
    mockSelectOrderBy([
      makeSession({
        id: "session_latest",
        finishedAt: new Date("2026-01-12T13:00:00.000Z"),
      }),
      makeSession({
        id: "session_older",
        finishedAt: new Date("2026-01-10T13:00:00.000Z"),
      }),
    ]);
    mockSelectWhere([
      makeSessionExercise({
        id: "session_exercise_latest",
        sessionId: "session_latest",
        log: "Latest note.",
      }),
      makeSessionExercise({
        id: "session_exercise_older",
        sessionId: "session_older",
        log: "Older note.",
      }),
    ]);
    mockSelectWhere([
      makeSet({
        id: "set_latest_1",
        sessionExerciseId: "session_exercise_latest",
        type: "top_set",
        loadKg: 105,
        reps: 8,
      }),
      makeSet({
        id: "set_latest_2",
        sessionExerciseId: "session_exercise_latest",
        type: "back_off",
        loadKg: 95,
        reps: 10,
      }),
      makeSet({
        id: "set_older_1",
        sessionExerciseId: "session_exercise_older",
        type: "normal",
        loadKg: 100,
        reps: 8,
      }),
    ]);
    mockSelectWhere([{ sessionId: "session_latest" }]);

    const response = await getExerciseProgress("exercise_1", {
      metric: "volume",
    });

    expect(response.exercise).toMatchObject({
      id: "exercise_1",
      isFavorite: true,
    });
    expect(response.metrics).toEqual({
      bestLoadKg: 105,
      estimatedOneRmKg: 133,
      lastVolumeKg: 1790,
    });
    expect(response.chart).toEqual([
      {
        date: "2026-01-10T13:00:00.000Z",
        label: expect.any(String),
        volumeKg: 800,
      },
      {
        date: "2026-01-12T13:00:00.000Z",
        label: expect.any(String),
        volumeKg: 1790,
      },
    ]);
    expect(response.history[0]).toMatchObject({
      sessionId: "session_latest",
      setCount: 2,
      mainSetType: "top_set",
      bestSet: {
        loadKg: 105,
        reps: 8,
      },
      isPr: true,
      log: "Latest note.",
    });
  });

  it("builds ordered chart and history summaries", () => {
    const summaries = buildExerciseProgressSummaries({
      sessions: [
        makeSession({
          id: "session_latest",
          finishedAt: new Date("2026-01-12T13:00:00.000Z"),
        }),
        makeSession({
          id: "session_older",
          finishedAt: new Date("2026-01-10T13:00:00.000Z"),
        }),
      ],
      sessionExercises: [
        makeSessionExercise({
          id: "session_exercise_latest",
          sessionId: "session_latest",
          log: "Latest note.",
        }),
        makeSessionExercise({
          id: "session_exercise_older",
          sessionId: "session_older",
          log: "Older note.",
        }),
      ],
      sets: [
        makeSet({
          id: "set_latest_1",
          sessionExerciseId: "session_exercise_latest",
          type: "top_set",
          loadKg: 105,
          reps: 8,
        }),
        makeSet({
          id: "set_older_1",
          sessionExerciseId: "session_exercise_older",
          type: "normal",
          loadKg: 100,
          reps: 8,
        }),
      ],
      prSessionIds: new Set(["session_latest"]),
      now: new Date("2026-01-13T10:00:00.000Z"),
    });

    expect(summaries.chart.map((summary) => summary.sessionId)).toEqual([
      "session_older",
      "session_latest",
    ]);
    expect(summaries.history.map((summary) => summary.sessionId)).toEqual([
      "session_latest",
      "session_older",
    ]);
    expect(summaries.toHistoryDto(summaries.history[0]!)).toMatchObject({
      sessionId: "session_latest",
      isPr: true,
      log: "Latest note.",
    });
  });
});
