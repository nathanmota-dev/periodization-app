import { beforeEach, describe, expect, it, vi } from "vitest";

import type { UserRow } from "@/lib/db/schema";

const { dbMock } = vi.hoisted(() => ({
  dbMock: {
    select: vi.fn(),
    update: vi.fn(),
  },
}));

vi.mock("@/lib/db", () => ({
  db: dbMock,
}));

import {
  ADMIN_EMAIL,
  defaultPreferences,
  getUserById,
  normalizeEmail,
  roleForEmail,
  syncUserRole,
  syncUserRoleById,
  toUserDto,
  updateUserPreferences,
} from "./user.service";

function makeUser(overrides: Partial<UserRow> = {}): UserRow {
  return {
    id: "user_1",
    name: "Nathan Mota",
    email: "nathan@example.com",
    emailVerified: null,
    image: null,
    role: "user",
    loadUnit: "kg",
    theme: "dark",
    defaultRestSeconds: 90,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
    ...overrides,
  };
}

function mockSelectRows(rows: UserRow[]) {
  const limit = vi.fn().mockResolvedValue(rows);
  const where = vi.fn(() => ({ limit }));
  const from = vi.fn(() => ({ where }));

  dbMock.select.mockReturnValue({ from });

  return { from, where, limit };
}

function mockUpdateReturning(rows: UserRow[]) {
  const returning = vi.fn().mockResolvedValue(rows);
  const where = vi.fn(() => ({ returning }));
  const set = vi.fn(() => ({ where }));

  dbMock.update.mockReturnValue({ set });

  return { set, where, returning };
}

function mockUpdateWithoutReturning() {
  const where = vi.fn().mockResolvedValue(undefined);
  const set = vi.fn(() => ({ where }));

  dbMock.update.mockReturnValue({ set });

  return { set, where };
}

describe("user.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("normalizes email before deciding the user role", () => {
    expect(normalizeEmail(`  ${ADMIN_EMAIL.toUpperCase()}  `)).toBe(
      ADMIN_EMAIL,
    );
    expect(roleForEmail(`  ${ADMIN_EMAIL.toUpperCase()}  `)).toBe("admin");
    expect(roleForEmail("lifter@example.com")).toBe("user");
  });

  it("maps a database user to the API dto with initials and preferences", () => {
    const dto = toUserDto(
      makeUser({ name: "Ana Silva", image: "https://example.com/ana.png" }),
    );

    expect(dto).toEqual({
      id: "user_1",
      name: "Ana Silva",
      initials: "AS",
      image: "https://example.com/ana.png",
      email: "nathan@example.com",
      role: "user",
      preferences: defaultPreferences,
    });
  });

  it("falls back to email prefix when the user has no display name", () => {
    const dto = toUserDto(
      makeUser({
        name: "   ",
        email: "lifter@example.com",
      }),
    );

    expect(dto.name).toBe("lifter");
    expect(dto.initials).toBe("L");
    expect(dto.image).toBeNull();
  });

  it("returns the selected user by id or null when not found", async () => {
    const user = makeUser();

    mockSelectRows([user]);
    await expect(getUserById(user.id)).resolves.toBe(user);

    mockSelectRows([]);
    await expect(getUserById("missing")).resolves.toBeNull();
  });

  it("does not update a user when the stored role is already correct", async () => {
    const user = makeUser({ email: "lifter@example.com", role: "user" });

    await expect(syncUserRole(user)).resolves.toBe(user);

    expect(dbMock.update).not.toHaveBeenCalled();
  });

  it("syncs the stored role when the email belongs to an admin", async () => {
    const user = makeUser({ email: ADMIN_EMAIL, role: "user" });
    const updatedUser = makeUser({ email: ADMIN_EMAIL, role: "admin" });
    const { set } = mockUpdateReturning([updatedUser]);

    await expect(syncUserRole(user)).resolves.toBe(updatedUser);

    expect(set).toHaveBeenCalledWith({
      role: "admin",
      updatedAt: expect.any(Date),
    });
  });

  it("syncs the stored role by id after NextAuth creates or signs in a user", async () => {
    const { set } = mockUpdateWithoutReturning();

    await syncUserRoleById("user_1", ADMIN_EMAIL);

    expect(set).toHaveBeenCalledWith({
      role: "admin",
      updatedAt: expect.any(Date),
    });
  });

  it("updates user preferences and returns the preferences dto", async () => {
    const updatedUser = makeUser({
      theme: "light",
      defaultRestSeconds: 120,
    });
    const { set } = mockUpdateReturning([updatedUser]);

    await expect(
      updateUserPreferences("user_1", {
        theme: "light",
        defaultRestSeconds: 120,
      }),
    ).resolves.toEqual({
      loadUnit: "kg",
      theme: "light",
      defaultRestSeconds: 120,
    });

    expect(set).toHaveBeenCalledWith({
      theme: "light",
      defaultRestSeconds: 120,
      updatedAt: expect.any(Date),
    });
  });

  it("throws a domain error when preference update does not return a user", async () => {
    mockUpdateReturning([]);

    await expect(
      updateUserPreferences("missing", { theme: "light" }),
    ).rejects.toMatchObject({
      code: "USER_NOT_FOUND",
      status: 404,
    });
  });
});
