import { isValidElement, type ReactNode } from "react";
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

import Dashboard from "./page";

function collectText(node: ReactNode): string[] {
  if (node === null || node === undefined || typeof node === "boolean") {
    return [];
  }

  if (typeof node === "string" || typeof node === "number") {
    return [String(node)];
  }

  if (Array.isArray(node)) {
    return node.flatMap(collectText);
  }

  if (isValidElement(node)) {
    const props = node.props as { children?: ReactNode };

    return collectText(props.children);
  }

  return [];
}

describe("Dashboard page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("greets the authenticated user by first name", async () => {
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

    const result = await Dashboard();
    const text = collectText(result);

    expect(text.join("")).toContain("Bom dia, Ana");
    expect(navigationMock.redirect).not.toHaveBeenCalled();
  });

  it("redirects when the user is not available", async () => {
    sessionMock.getCurrentUser.mockResolvedValue(null);

    await expect(Dashboard()).rejects.toThrow("redirect:/");

    expect(navigationMock.redirect).toHaveBeenCalledWith("/");
  });
});
