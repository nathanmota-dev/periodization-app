import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "@/lib/api/errors";

const { authServiceMock } = vi.hoisted(() => ({
  authServiceMock: {
    getMe: vi.fn(),
  },
}));

vi.mock("@/lib/auth/auth.service", () => authServiceMock);

import { GET } from "./route";

describe("GET /api/auth/me", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns the current auth payload", async () => {
    authServiceMock.getMe.mockResolvedValue({ user: null });

    const response = await GET();

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ user: null });
  });

  it("serializes service errors", async () => {
    authServiceMock.getMe.mockRejectedValue(
      new ApiError({
        code: "AUTH_REQUIRED",
        message: "Authentication required.",
        status: 401,
      }),
    );

    const response = await GET();

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "AUTH_REQUIRED",
      },
    });
  });
});
