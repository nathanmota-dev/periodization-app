import { notFound, redirect } from "next/navigation";

import { ApiError } from "@/lib/api/errors";

/**
 * Awaits a service call made by a protected page and turns its expected errors
 * into navigation: an expired session goes to the login screen and, when
 * `notFoundOn404` is set, a missing resource shows the not-found page.
 */
export async function loadProtected<T>(
  data: Promise<T>,
  { notFoundOn404 = false }: { notFoundOn404?: boolean } = {},
): Promise<T> {
  try {
    return await data;
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) {
        redirect("/");
      }

      if (error.status === 404 && notFoundOn404) {
        notFound();
      }
    }

    throw error;
  }
}
