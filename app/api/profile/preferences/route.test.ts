import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "@/lib/api/errors";

const { profileServiceMock } = vi.hoisted(() => ({
  profileServiceMock: {
    getAuthenticatedProfileUser: vi.fn(),
    updateProfilePreferences: vi.fn(),
  },
}));

vi.mock("@/lib/profile/profile.service", () => profileServiceMock);

import { PATCH } from "./route";

function jsonRequest(body: unknown) {
  return new Request("http://localhost/api/profile/preferences", {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

describe("PATCH /api/profile/preferences", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("validates and updates the authenticated user's preferences", async () => {
    profileServiceMock.getAuthenticatedProfileUser.mockResolvedValue({
      id: "user_1",
    });
    profileServiceMock.updateProfilePreferences.mockResolvedValue({
      preferences: {
        loadUnit: "kg",
        theme: "light",
        defaultRestSeconds: 120,
      },
    });

    const response = await PATCH(
      jsonRequest({
        theme: "light",
        defaultRestSeconds: 120,
      }),
    );

    expect(profileServiceMock.updateProfilePreferences).toHaveBeenCalledWith(
      "user_1",
      {
        theme: "light",
        defaultRestSeconds: 120,
      },
    );
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      preferences: {
        loadUnit: "kg",
        theme: "light",
        defaultRestSeconds: 120,
      },
    });
  });

  it("returns validation errors without updating preferences", async () => {
    profileServiceMock.getAuthenticatedProfileUser.mockResolvedValue({
      id: "user_1",
    });

    const response = await PATCH(
      jsonRequest({
        theme: "system",
      }),
    );

    expect(response.status).toBe(422);
    expect(profileServiceMock.updateProfilePreferences).not.toHaveBeenCalled();
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "REQUEST_VALIDATION_FAILED",
      },
    });
  });

  it("returns invalid JSON errors without updating preferences", async () => {
    profileServiceMock.getAuthenticatedProfileUser.mockResolvedValue({
      id: "user_1",
    });

    const response = await PATCH(
      new Request("http://localhost/api/profile/preferences", {
        method: "PATCH",
        body: "{invalid-json",
      }),
    );

    expect(response.status).toBe(400);
    expect(profileServiceMock.updateProfilePreferences).not.toHaveBeenCalled();
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "INVALID_JSON_BODY",
      },
    });
  });

  it("returns auth errors without parsing or updating preferences", async () => {
    profileServiceMock.getAuthenticatedProfileUser.mockRejectedValue(
      new ApiError({
        code: "AUTH_REQUIRED",
        message: "Authentication required.",
        status: 401,
      }),
    );

    const response = await PATCH(jsonRequest({ theme: "light" }));

    expect(response.status).toBe(401);
    expect(profileServiceMock.updateProfilePreferences).not.toHaveBeenCalled();
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "AUTH_REQUIRED",
      },
    });
  });
});
