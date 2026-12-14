import { eq } from "drizzle-orm";

import { userNotFoundError } from "@/lib/api/errors";
import { db } from "@/lib/db";
import { users, type UserRow } from "@/lib/db/schema";

import type {
  RoleDto,
  UpdateUserPreferencesPayloadDto,
  UserDto,
  UserPreferencesDto,
} from "./dtos";

export const ADMIN_EMAIL = "nathansmota@gmail.com";

export const defaultPreferences: UserPreferencesDto = {
  loadUnit: "kg",
  theme: "dark",
  defaultRestSeconds: 90,
};

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function roleForEmail(email: string): RoleDto {
  return normalizeEmail(email) === ADMIN_EMAIL ? "admin" : "user";
}

function initialsFromUser(name: string | null, email: string) {
  const source = name?.trim() || email.split("@")[0] || "User";
  const parts = source
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);

  if (parts.length === 0) {
    return "US";
  }

  return parts.map((part) => part[0]?.toUpperCase()).join("");
}

export function toUserDto(user: UserRow): UserDto {
  const name = user.name?.trim() || user.email.split("@")[0] || "User";

  return {
    id: user.id,
    name,
    initials: initialsFromUser(name, user.email),
    image: user.image,
    email: user.email,
    role: user.role,
    preferences: {
      loadUnit: user.loadUnit,
      theme: user.theme,
      defaultRestSeconds: user.defaultRestSeconds,
    },
  };
}

export async function getUserById(userId: string) {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  return user ?? null;
}

export async function syncUserRole(user: UserRow) {
  const role = roleForEmail(user.email);

  if (user.role === role) {
    return user;
  }

  const [updatedUser] = await db
    .update(users)
    .set({ role, updatedAt: new Date() })
    .where(eq(users.id, user.id))
    .returning();

  return updatedUser ?? { ...user, role };
}

export async function syncUserRoleById(userId: string, email: string) {
  const role = roleForEmail(email);

  await db
    .update(users)
    .set({ role, updatedAt: new Date() })
    .where(eq(users.id, userId));
}

export async function updateUserPreferences(
  userId: string,
  preferences: UpdateUserPreferencesPayloadDto,
) {
  const [updatedUser] = await db
    .update(users)
    .set({
      ...preferences,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId))
    .returning();

  if (!updatedUser) {
    throw userNotFoundError(userId);
  }

  return toUserDto(updatedUser).preferences;
}
