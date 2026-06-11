import type { DefaultSession } from "next-auth";

import type { RoleDto, UserPreferencesDto } from "@/lib/auth/dtos";

declare module "next-auth" {
  interface Session {
    user?: {
      id: string;
      role: RoleDto;
      preferences: UserPreferencesDto;
    } & DefaultSession["user"];
  }

  interface User {
    role?: RoleDto;
    preferences?: UserPreferencesDto;
  }
}
