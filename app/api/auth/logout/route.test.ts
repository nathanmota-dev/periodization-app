import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "@/lib/api/errors";

const { authServiceMock, headersMock } = vi.hoisted(() => ({
  authServiceMock: {
    authCookieNames: ["session-cookie", "csrf-cookie"],
    logoutCurrentSession: vi.fn(),
  },
  headersMock: {
    cookies: vi.fn(),
  },
}));

vi.mock("next/headers", () => headersMock);

vi.mock("@/lib/auth/auth.service", () => authServiceMock);

import { POST } from "./route";

describe("POST /api/auth/logout", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("logs out the current session and clears auth cookies", async () => {
    const cookieStore = { get: vi.fn() };

    headersMock.cookies.mockResolvedValue(cookieStore);
    authServiceMock.logoutCurrentSession.mockResolvedValue({ success: true });

    const response = await POST();

    expect(headersMock.cookies).toHaveBeenCalledTimes(1);
    expect(authServiceMock.logoutCurrentSession).toHaveBeenCalledWith(
      cookieStore,
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("set-cookie")).toContain("session-cookie=");
    expect(response.headers.get("set-cookie")).toContain("csrf-cookie=");
    await expect(response.json()).resolves.toEqual({ success: true });
  });

  it("serializes logout errors", async () => {
    headersMock.cookies.mockResolvedValue({ get: vi.fn() });
    authServiceMock.logoutCurrentSession.mockRejectedValue(
      new ApiError({
        code: "LOGOUT_FAILED",
        message: "Logout failed.",
        status: 500,
      }),
    );

    const response = await POST();

    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "LOGOUT_FAILED",
      },
    });
  });
});
