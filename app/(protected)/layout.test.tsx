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

import { AvatarUserProvider } from "@/app/components/user-avatar";

import ProtectedLayout from "./layout";

const user = {
  id: "user_1",
  name: "Ana Silva",
  initials: "AS",
  image: "https://example.com/ana.png",
  email: "ana@example.com",
  role: "user",
  preferences: {
    loadUnit: "kg",
    theme: "dark",
    defaultRestSeconds: 90,
  },
};

describe("ProtectedLayout", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders protected children for authenticated users", async () => {
    const children = <div>Protected content</div>;

    sessionMock.getCurrentUser.mockResolvedValue(user);

    const result = await ProtectedLayout({ children });

    expect(result.type).toBe(AvatarUserProvider);
    expect(result.props).toEqual({
      children,
      user: { image: "https://example.com/ana.png", initials: "AS" },
    });
    expect(navigationMock.redirect).not.toHaveBeenCalled();
  });

  it("redirects anonymous users to the login page", async () => {
    sessionMock.getCurrentUser.mockResolvedValue(null);

    await expect(
      ProtectedLayout({ children: <div>Protected content</div> }),
    ).rejects.toThrow("redirect:/");

    expect(navigationMock.redirect).toHaveBeenCalledWith("/");
  });
});
