import { unauthorizedError } from "@/lib/api/errors";
import { requireCurrentUser } from "@/lib/auth/session";

export async function requireWorkoutUser() {
  const user = await requireCurrentUser();

  if (!user) {
    throw unauthorizedError();
  }

  return user;
}
