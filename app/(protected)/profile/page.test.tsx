import { isValidElement, type ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { profileServiceMock } = vi.hoisted(() => ({
  profileServiceMock: {
    getProfile: vi.fn(),
  },
}));

vi.mock("@/lib/profile/profile.service", () => profileServiceMock);

import { AdminExercisesPanel } from "./admin-exercises-panel";
import Profile from "./page";

type ProfilePayload = Awaited<ReturnType<typeof profileServiceMock.getProfile>>;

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

function hasElementType(node: ReactNode, type: unknown): boolean {
  if (node === null || node === undefined || typeof node === "boolean") {
    return false;
  }

  if (typeof node === "string" || typeof node === "number") {
    return false;
  }

  if (Array.isArray(node)) {
    return node.some((child) => hasElementType(child, type));
  }

  if (isValidElement(node)) {
    const props = node.props as { children?: ReactNode };

    return node.type === type || hasElementType(props.children, type);
  }

  return false;
}

function makeProfile(
  overrides: Partial<ProfilePayload["user"]> = {},
): ProfilePayload {
  return {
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
      ...overrides,
    },
    totals: {
      workouts: 7,
      validSets: 84,
      prs: 3,
    },
  };
}

describe("Profile page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders authenticated profile data and the admin panel for admins", async () => {
    profileServiceMock.getProfile.mockResolvedValue(makeProfile());

    const result = await Profile();
    const text = collectText(result);

    expect(profileServiceMock.getProfile).toHaveBeenCalledTimes(1);
    expect(hasElementType(result, AdminExercisesPanel)).toBe(true);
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
      ]),
    );
  });

  it("renders the locked admin area for non-admin users", async () => {
    profileServiceMock.getProfile.mockResolvedValue(
      makeProfile({ role: "user" }),
    );

    const result = await Profile();
    const text = collectText(result);

    expect(hasElementType(result, AdminExercisesPanel)).toBe(false);
    expect(text).toEqual(
      expect.arrayContaining([
        "Área admin",
        "Gerenciamento de exercícios globais disponível apenas para administradores.",
        "Bloqueado",
      ]),
    );
  });
});
