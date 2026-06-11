import { isValidElement, type ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { profileServiceMock } = vi.hoisted(() => ({
  profileServiceMock: {
    getProfile: vi.fn(),
  },
}));

vi.mock("@/lib/profile/profile.service", () => profileServiceMock);

import Profile from "./page";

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

describe("Profile page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders authenticated profile data from the profile service", async () => {
    profileServiceMock.getProfile.mockResolvedValue({
      user: {
        id: "user_1",
        name: "Ana Silva",
        initials: "AS",
        email: "ana@example.com",
        role: "admin",
        preferences: {
          loadUnit: "kg",
          theme: "light",
          defaultRestSeconds: 120,
        },
      },
      totals: {
        workouts: 7,
        validSets: 84,
        prs: 3,
      },
    });

    const result = await Profile();
    const text = collectText(result);

    expect(profileServiceMock.getProfile).toHaveBeenCalledTimes(1);
    expect(text).toEqual(
      expect.arrayContaining([
        "AS",
        "Ana Silva",
        "ana@example.com",
        "7",
        "84",
        "3",
        "KG",
        "Claro",
        "120 segundos",
        "Admin",
      ]),
    );
  });
});
