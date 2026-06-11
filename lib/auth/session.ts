import { getServerSession } from "next-auth";

import { authOptions } from "./options";
import { getUserById, syncUserRole, toUserDto } from "./user.service";

export async function auth() {
  return getServerSession(authOptions);
}

export async function getCurrentUser() {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return null;
  }

  const user = await getUserById(userId);

  if (!user) {
    return null;
  }

  return toUserDto(await syncUserRole(user));
}

export async function requireCurrentUser() {
  const user = await getCurrentUser();

  if (!user) {
    return null;
  }

  return user;
}
