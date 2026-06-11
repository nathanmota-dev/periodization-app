import { beforeEach, describe, expect, it, vi } from "vitest";

const { navigationMock, sessionMock } = vi.hoisted(() => ({
  navigationMock: {
    redirect: vi.fn((path: string) => {
      throw new Error(`redirect:${path}`);
    }),
  },
  sessionMock: {
    getCurrentUser: vi.fn(),
  },
}));

vi.mock("next/navigation", () => navigationMock);

vi.mock("@/lib/auth/session", () => sessionMock);

import Home from "./page";
import { Login } from "./components/login";

describe("Home", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("redirects authenticated users to the dashboard", async () => {
    sessionMock.getCurrentUser.mockResolvedValue({
      id: "user_1",
      name: "Ana Silva",
      initials: "AS",
      email: "ana@example.com",
      role: "user",
      preferences: {
        loadUnit: "kg",
        theme: "dark",
        defaultRestSeconds: 90,
      },
    });

    await expect(Home()).rejects.toThrow("redirect:/dashboard");

    expect(navigationMock.redirect).toHaveBeenCalledWith("/dashboard");
  });

  it("renders login for anonymous users", async () => {
    sessionMock.getCurrentUser.mockResolvedValue(null);

    const result = await Home();

    expect(navigationMock.redirect).not.toHaveBeenCalled();
    expect(result.type).toBe(Login);
  });
});
