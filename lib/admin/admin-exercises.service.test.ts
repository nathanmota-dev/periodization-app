import { beforeEach, describe, expect, it, vi } from "vitest";

import type { ExerciseRow } from "@/lib/db/schema";

const { dbMock, sessionMock } = vi.hoisted(() => ({
  dbMock: {
    select: vi.fn(),
    insert: vi.fn(),
    update: vi.fn(),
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
  createAdminExercise,
  deleteAdminExercise,
  listAdminExercises,
  requireAdminUser,
  toAdminExerciseDto,
  updateAdminExercise,
} from "./admin-exercises.service";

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

function mockAdminUser() {
  sessionMock.requireCurrentUser.mockResolvedValue({
    id: "admin_1",
    role: "admin",
  });
}

function mockSelectRows(rows: ExerciseRow[]) {
  const orderBy = vi.fn().mockResolvedValue(rows);
  const where = vi.fn(() => ({ orderBy }));
  const from = vi.fn(() => ({ where }));

  dbMock.select.mockReturnValue({ from });

  return { from, where, orderBy };
}

function mockInsertReturning(rows: ExerciseRow[]) {
  const returning = vi.fn().mockResolvedValue(rows);
  const values = vi.fn(() => ({ returning }));

  dbMock.insert.mockReturnValue({ values });

  return { values, returning };
}

function mockUpdateReturning(rows: ExerciseRow[]) {
  const returning = vi.fn().mockResolvedValue(rows);
  const where = vi.fn(() => ({ returning }));
  const set = vi.fn(() => ({ where }));

  dbMock.update.mockReturnValue({ set });

  return { set, where, returning };
}

describe("admin-exercises.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("maps a global exercise row to the admin dto", () => {
    expect(toAdminExerciseDto(makeExercise())).toEqual({
      id: "exercise_1",
      name: "Bench Press",
      muscleGroup: "Chest",
      equipment: "Barbell",
      movementPattern: "horizontal_push",
      source: "global",
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-02T00:00:00.000Z",
      archivedAt: undefined,
    });
  });

  it("requires an authenticated admin user", async () => {
    sessionMock.requireCurrentUser.mockResolvedValue(null);

    await expect(requireAdminUser()).rejects.toMatchObject({
      code: "AUTH_REQUIRED",
      status: 401,
    });

    sessionMock.requireCurrentUser.mockResolvedValue({
      id: "user_1",
      role: "user",
    });

    await expect(requireAdminUser()).rejects.toMatchObject({
      code: "FORBIDDEN",
      status: 403,
    });
  });

  it("lists global exercises for admins", async () => {
    mockAdminUser();
    mockSelectRows([makeExercise()]);

    await expect(
      listAdminExercises({
        q: "bench",
        muscleGroup: "Chest",
        equipment: "Barbell",
        includeArchived: false,
      }),
    ).resolves.toEqual({
      exercises: [
        {
          id: "exercise_1",
          name: "Bench Press",
          muscleGroup: "Chest",
          equipment: "Barbell",
          movementPattern: "horizontal_push",
          source: "global",
          createdAt: "2026-01-01T00:00:00.000Z",
          updatedAt: "2026-01-02T00:00:00.000Z",
          archivedAt: undefined,
        },
      ],
    });

    expect(dbMock.select).toHaveBeenCalledOnce();
  });

  it("creates a global exercise without a user owner", async () => {
    mockAdminUser();
    const { values } = mockInsertReturning([makeExercise()]);

    await expect(
      createAdminExercise({
        name: "Bench Press",
        muscleGroup: "Chest",
        equipment: "Barbell",
      }),
    ).resolves.toMatchObject({
      exercise: {
        id: "exercise_1",
        source: "global",
      },
    });

    expect(values).toHaveBeenCalledWith({
      name: "Bench Press",
      muscleGroup: "Chest",
      equipment: "Barbell",
      source: "global",
      userId: null,
    });
  });

  it("updates only global exercises and can archive them", async () => {
    mockAdminUser();
    const archivedExercise = makeExercise({
      archivedAt: new Date("2026-01-03T00:00:00.000Z"),
      updatedAt: new Date("2026-01-03T00:00:00.000Z"),
    });
    const { set } = mockUpdateReturning([archivedExercise]);

    await expect(
      updateAdminExercise("exercise_1", {
        name: "Incline Bench Press",
        archived: true,
      }),
    ).resolves.toMatchObject({
      exercise: {
        id: "exercise_1",
        archivedAt: "2026-01-03T00:00:00.000Z",
      },
    });

    expect(set).toHaveBeenCalledWith({
      name: "Incline Bench Press",
      archivedAt: expect.any(Date),
      updatedAt: expect.any(Date),
    });
  });

  it("throws a not found error when no global exercise is updated", async () => {
    mockAdminUser();
    mockUpdateReturning([]);

    await expect(
      updateAdminExercise("missing", { name: "Missing" }),
    ).rejects.toMatchObject({
      code: "EXERCISE_NOT_FOUND",
      status: 404,
    });
  });

  it("archives global exercises when deleting", async () => {
    mockAdminUser();
    const { set } = mockUpdateReturning([
      makeExercise({
        archivedAt: new Date("2026-01-03T00:00:00.000Z"),
      }),
    ]);

    await expect(deleteAdminExercise("exercise_1")).resolves.toEqual({
      success: true,
    });

    expect(set).toHaveBeenCalledWith({
      archivedAt: expect.any(Date),
      updatedAt: expect.any(Date),
    });
  });
});
