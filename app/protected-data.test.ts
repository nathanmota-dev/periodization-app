import { describe, expect, it, vi } from "vitest";

const { navigationMock } = vi.hoisted(() => ({
  navigationMock: {
    notFound: vi.fn(() => {
      throw new Error("notFound");
    }),
    redirect: vi.fn((path: string) => {
      throw new Error(`redirect:${path}`);
    }),
  },
}));

vi.mock("next/navigation", () => navigationMock);

import { ApiError, unauthorizedError } from "@/lib/api/errors";

import { loadProtected } from "./protected-data";

const missing = () =>
  new ApiError({ code: "NOT_FOUND", message: "Not found.", status: 404 });

describe("loadProtected", () => {
  it("returns what the service returned", async () => {
    await expect(loadProtected(Promise.resolve("data"))).resolves.toBe("data");
  });

  it("sends unauthenticated users to the login screen", async () => {
    await expect(
      loadProtected(Promise.reject(unauthorizedError())),
    ).rejects.toThrow("redirect:/");
  });

  it("shows the not-found page only when asked to", async () => {
    await expect(
      loadProtected(Promise.reject(missing()), { notFoundOn404: true }),
    ).rejects.toThrow("notFound");
    await expect(loadProtected(Promise.reject(missing()))).rejects.toThrow(
      "Not found.",
    );
  });

  it("lets unexpected errors through", async () => {
    await expect(
      loadProtected(Promise.reject(new Error("boom")), { notFoundOn404: true }),
    ).rejects.toThrow("boom");
  });
});
