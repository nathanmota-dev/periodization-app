import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import type { ZodType } from "zod";

type FetchProtectedApiOptions = {
  notFoundOn404?: boolean;
  init?: RequestInit;
};

async function buildInternalApiRequest(path: string) {
  const requestHeaders = await headers();
  const host =
    requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto") ?? "http";
  const origin = host ? `${protocol}://${host}` : "http://localhost:3000";

  return {
    cookie: requestHeaders.get("cookie"),
    url: new URL(path, origin).toString(),
  };
}

export async function fetchProtectedApi<T>(
  path: string,
  schema: ZodType<T>,
  options: FetchProtectedApiOptions = {},
): Promise<T> {
  const { cookie, url } = await buildInternalApiRequest(path);
  const response = await fetch(url, {
    cache: "no-store",
    ...options.init,
    headers: {
      ...(cookie ? { cookie } : {}),
      ...(options.init?.headers ?? {}),
    },
  });

  if (response.status === 401) {
    redirect("/");
  }

  if (response.status === 404 && options.notFoundOn404) {
    notFound();
  }

  if (!response.ok) {
    throw new Error(`Failed to load ${path}: ${response.status}`);
  }

  return schema.parse(await response.json());
}
