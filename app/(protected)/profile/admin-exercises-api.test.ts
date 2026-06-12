import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  archiveAdminExercise,
  createAdminExercise,
  listAdminExercises,
  updateAdminExercise,
} from "./admin-exercises-api";

const exercise = {
  id: "exercise_1",
  name: "Bench Press",
  muscleGroup: "Chest",
  equipment: "Barbell",
  source: "global",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
} as const;

function jsonResponse(body: unknown, init?: ResponseInit) {
  return new Response(JSON.stringify(body), {
    headers: {
      "Content-Type": "application/json",
    },
    ...init,
  });
}

describe("admin exercises API client", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("lists admin exercises with query filters", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ exercises: [exercise] }));

    await expect(
      listAdminExercises({
        q: "bench",
        muscleGroup: "Chest",
        equipment: "Barbell",
        includeArchived: true,
      }),
    ).resolves.toEqual({ exercises: [exercise] });

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/admin/exercises?q=bench&muscleGroup=Chest&equipment=Barbell&includeArchived=true",
    );
  });

  it("creates an admin exercise", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ exercise }));

    await expect(
      createAdminExercise({
        name: "Bench Press",
        muscleGroup: "Chest",
        equipment: "Barbell",
      }),
    ).resolves.toEqual({ exercise });

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/admin/exercises",
      expect.objectContaining({
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: "Bench Press",
          muscleGroup: "Chest",
          equipment: "Barbell",
        }),
      }),
    );
  });

  it("updates an admin exercise", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ exercise }));

    await expect(
      updateAdminExercise("exercise_1", {
        name: "Incline Bench Press",
      }),
    ).resolves.toEqual({ exercise });

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/admin/exercises/exercise_1",
      expect.objectContaining({
        method: "PATCH",
        body: JSON.stringify({
          name: "Incline Bench Press",
        }),
      }),
    );
  });

  it("archives an admin exercise", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ success: true }));

    await expect(archiveAdminExercise("exercise_1")).resolves.toEqual({
      success: true,
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/admin/exercises/exercise_1",
      {
        method: "DELETE",
      },
    );
  });

  it("throws the first validation issue from API errors", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(
        {
          error: {
            message: "Request payload validation failed.",
            details: {
              issues: [
                {
                  message: "Name is required.",
                },
              ],
            },
          },
        },
        { status: 422 },
      ),
    );

    await expect(
      createAdminExercise({
        name: "",
        muscleGroup: "Chest",
        equipment: "Barbell",
      }),
    ).rejects.toThrow("Name is required.");
  });
});
