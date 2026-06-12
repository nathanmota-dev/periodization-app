import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "@/lib/api/errors";

const { adminExercisesServiceMock } = vi.hoisted(() => ({
  adminExercisesServiceMock: {
    updateAdminExercise: vi.fn(),
    deleteAdminExercise: vi.fn(),
  },
}));

vi.mock("@/lib/admin/admin-exercises.service", () => adminExercisesServiceMock);

import { DELETE, PATCH } from "./route";

function context(exerciseId = "exercise_1") {
  return {
    params: Promise.resolve({ exerciseId }),
  };
}

function jsonRequest(body: unknown) {
  return new Request("http://localhost/api/admin/exercises/exercise_1", {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

describe("PATCH /api/admin/exercises/[exerciseId]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("validates and updates a global exercise", async () => {
    const exercise = {
      id: "exercise_1",
      name: "Incline Bench Press",
      muscleGroup: "Chest",
      equipment: "Barbell",
      source: "global",
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-02T00:00:00.000Z",
    };

    adminExercisesServiceMock.updateAdminExercise.mockResolvedValue({
      exercise,
    });

    const response = await PATCH(
      jsonRequest({
        name: " Incline Bench Press ",
        archived: false,
      }),
      context(),
    );

    expect(adminExercisesServiceMock.updateAdminExercise).toHaveBeenCalledWith(
      "exercise_1",
      {
        name: "Incline Bench Press",
        archived: false,
      },
    );
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ exercise });
  });

  it("returns validation errors without updating", async () => {
    const response = await PATCH(
      jsonRequest({
        archived: "false",
      }),
      context(),
    );

    expect(response.status).toBe(422);
    expect(
      adminExercisesServiceMock.updateAdminExercise,
    ).not.toHaveBeenCalled();
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "REQUEST_VALIDATION_FAILED",
      },
    });
  });

  it("serializes not found errors", async () => {
    adminExercisesServiceMock.updateAdminExercise.mockRejectedValue(
      new ApiError({
        code: "EXERCISE_NOT_FOUND",
        message: "Not found.",
        status: 404,
      }),
    );

    const response = await PATCH(jsonRequest({ name: "Missing" }), context());

    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "EXERCISE_NOT_FOUND",
      },
    });
  });
});

describe("DELETE /api/admin/exercises/[exerciseId]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("archives a global exercise", async () => {
    adminExercisesServiceMock.deleteAdminExercise.mockResolvedValue({
      success: true,
    });

    const response = await DELETE(
      new Request("http://localhost/api/admin/exercises/exercise_1", {
        method: "DELETE",
      }),
      context(),
    );

    expect(adminExercisesServiceMock.deleteAdminExercise).toHaveBeenCalledWith(
      "exercise_1",
    );
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ success: true });
  });

  it("serializes delete errors", async () => {
    adminExercisesServiceMock.deleteAdminExercise.mockRejectedValue(
      new ApiError({
        code: "FORBIDDEN",
        message: "Forbidden.",
        status: 403,
      }),
    );

    const response = await DELETE(
      new Request("http://localhost/api/admin/exercises/exercise_1", {
        method: "DELETE",
      }),
      context(),
    );

    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "FORBIDDEN",
      },
    });
  });
});
