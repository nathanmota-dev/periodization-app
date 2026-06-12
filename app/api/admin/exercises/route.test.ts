import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "@/lib/api/errors";

const { adminExercisesServiceMock } = vi.hoisted(() => ({
  adminExercisesServiceMock: {
    listAdminExercises: vi.fn(),
    createAdminExercise: vi.fn(),
  },
}));

vi.mock("@/lib/admin/admin-exercises.service", () => adminExercisesServiceMock);

import { GET, POST } from "./route";

function jsonRequest(body: unknown) {
  return new Request("http://localhost/api/admin/exercises", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

describe("GET /api/admin/exercises", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("parses filters and returns admin exercises", async () => {
    adminExercisesServiceMock.listAdminExercises.mockResolvedValue({
      exercises: [],
    });

    const response = await GET(
      new Request(
        "http://localhost/api/admin/exercises?q=bench&muscleGroup=Chest&equipment=Barbell&includeArchived=true",
      ),
    );

    expect(adminExercisesServiceMock.listAdminExercises).toHaveBeenCalledWith({
      q: "bench",
      muscleGroup: "Chest",
      equipment: "Barbell",
      includeArchived: true,
    });
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ exercises: [] });
  });

  it("returns validation errors for invalid query params", async () => {
    const response = await GET(
      new Request(
        "http://localhost/api/admin/exercises?includeArchived=maybe",
      ),
    );

    expect(response.status).toBe(422);
    expect(
      adminExercisesServiceMock.listAdminExercises,
    ).not.toHaveBeenCalled();
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "REQUEST_VALIDATION_FAILED",
      },
    });
  });

  it("serializes service errors", async () => {
    adminExercisesServiceMock.listAdminExercises.mockRejectedValue(
      new ApiError({
        code: "FORBIDDEN",
        message: "Forbidden.",
        status: 403,
      }),
    );

    const response = await GET(
      new Request("http://localhost/api/admin/exercises"),
    );

    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "FORBIDDEN",
      },
    });
  });
});

describe("POST /api/admin/exercises", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("validates and creates a global exercise", async () => {
    const exercise = {
      id: "exercise_1",
      name: "Bench Press",
      muscleGroup: "Chest",
      equipment: "Barbell",
      source: "global",
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
    };

    adminExercisesServiceMock.createAdminExercise.mockResolvedValue({
      exercise,
    });

    const response = await POST(
      jsonRequest({
        name: " Bench Press ",
        muscleGroup: "Chest",
        equipment: "Barbell",
      }),
    );

    expect(adminExercisesServiceMock.createAdminExercise).toHaveBeenCalledWith({
      name: "Bench Press",
      muscleGroup: "Chest",
      equipment: "Barbell",
    });
    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toEqual({ exercise });
  });

  it("returns validation errors without creating an exercise", async () => {
    const response = await POST(
      jsonRequest({
        name: "",
        muscleGroup: "Chest",
        equipment: "Barbell",
      }),
    );

    expect(response.status).toBe(422);
    expect(
      adminExercisesServiceMock.createAdminExercise,
    ).not.toHaveBeenCalled();
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "REQUEST_VALIDATION_FAILED",
      },
    });
  });

  it("returns invalid JSON errors", async () => {
    const response = await POST(
      new Request("http://localhost/api/admin/exercises", {
        method: "POST",
        body: "{invalid-json",
      }),
    );

    expect(response.status).toBe(400);
    expect(
      adminExercisesServiceMock.createAdminExercise,
    ).not.toHaveBeenCalled();
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "INVALID_JSON_BODY",
      },
    });
  });
});
