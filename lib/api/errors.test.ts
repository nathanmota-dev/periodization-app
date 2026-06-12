import { describe, expect, it } from "vitest";
import { z } from "zod";

import {
  ApiError,
  forbiddenError,
  handleApiError,
  parseDto,
  parseJsonBody,
  unauthorizedError,
} from "./errors";

describe("api errors", () => {
  it("parses a dto with zod", () => {
    const schema = z.object({ name: z.string() });

    expect(parseDto(schema, { name: "Lower A" })).toEqual({
      name: "Lower A",
    });
  });

  it("throws a validation error with flattened issue details", () => {
    const schema = z.object({ defaultRestSeconds: z.number().min(30) });

    expect(() => parseDto(schema, { defaultRestSeconds: 10 })).toThrow(
      ApiError,
    );

    try {
      parseDto(schema, { defaultRestSeconds: 10 });
    } catch (error) {
      expect(error).toMatchObject({
        code: "REQUEST_VALIDATION_FAILED",
        status: 422,
        details: {
          issues: [
            {
              field: "defaultRestSeconds",
            },
          ],
        },
      });
    }
  });

  it("wraps invalid request JSON as a domain error", async () => {
    const request = new Request("http://localhost/api/profile/preferences", {
      method: "PATCH",
      body: "{invalid-json",
    });

    await expect(parseJsonBody(request)).rejects.toMatchObject({
      code: "INVALID_JSON_BODY",
      status: 400,
    });
  });

  it("serializes ApiError instances with their status code", async () => {
    const response = handleApiError(unauthorizedError(), "GET /api/profile");

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "AUTH_REQUIRED",
        details: {
          action: "sign_in_with_google",
        },
      },
    });
  });

  it("creates forbidden errors for authenticated users without permission", () => {
    expect(forbiddenError()).toMatchObject({
      code: "FORBIDDEN",
      status: 403,
    });
  });

  it("serializes unknown errors as unexpected server errors", async () => {
    const response = handleApiError(
      new Error("database unavailable"),
      "GET /api/profile",
    );

    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: "UNEXPECTED_SERVER_ERROR",
        details: {
          context: "GET /api/profile",
        },
      },
    });
  });
});
