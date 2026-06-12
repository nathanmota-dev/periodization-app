import { NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";

type ApiErrorParams = {
  code: string;
  message: string;
  status: number;
  details?: Record<string, unknown>;
  cause?: unknown;
};

type ErrorDebugDto = {
  context?: string;
  name?: string;
  message?: string;
  stack?: string;
};

export type ApiErrorDto = {
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
    debug?: ErrorDebugDto;
  };
};

export class ApiError extends Error {
  readonly code: string;
  readonly status: number;
  readonly details?: Record<string, unknown>;
  override readonly cause?: unknown;

  constructor({ code, message, status, details, cause }: ApiErrorParams) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
    this.details = details;
    this.cause = cause;
  }
}

export function unauthorizedError() {
  return new ApiError({
    code: "AUTH_REQUIRED",
    message: "You must be authenticated to access this resource.",
    status: 401,
    details: {
      action: "sign_in_with_google",
    },
  });
}

export function forbiddenError() {
  return new ApiError({
    code: "FORBIDDEN",
    message: "You do not have permission to access this resource.",
    status: 403,
  });
}

export function invalidJsonError(cause: unknown) {
  return new ApiError({
    code: "INVALID_JSON_BODY",
    message: "Request body must be valid JSON.",
    status: 400,
    details: {
      expected: "A JSON object body.",
    },
    cause,
  });
}

export function validationError(error: ZodError) {
  return new ApiError({
    code: "REQUEST_VALIDATION_FAILED",
    message: "Request payload validation failed.",
    status: 422,
    details: {
      issues: error.issues.map((issue) => ({
        field: issue.path.join(".") || "body",
        code: issue.code,
        message: issue.message,
      })),
    },
    cause: error,
  });
}

export function userNotFoundError(userId: string) {
  return new ApiError({
    code: "USER_NOT_FOUND",
    message: "The authenticated user was not found in the database.",
    status: 404,
    details: {
      userId,
    },
  });
}

export async function parseJsonBody(request: Request) {
  try {
    return await request.json();
  } catch (error) {
    throw invalidJsonError(error);
  }
}

export function parseDto<T>(schema: ZodType<T>, value: unknown) {
  const parsed = schema.safeParse(value);

  if (!parsed.success) {
    throw validationError(parsed.error);
  }

  return parsed.data;
}

function isProduction() {
  return process.env.NODE_ENV === "production";
}

function toDebug(error: unknown, context?: string): ErrorDebugDto | undefined {
  if (isProduction()) {
    return undefined;
  }

  if (error instanceof Error) {
    return {
      context,
      name: error.name,
      message: error.message,
      stack: error.stack,
    };
  }

  return {
    context,
    message: String(error),
  };
}

export function handleApiError(error: unknown, context: string) {
  if (error instanceof ApiError) {
    const body: ApiErrorDto = {
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
        debug: toDebug(error.cause ?? error, context),
      },
    };

    return NextResponse.json(body, { status: error.status });
  }

  const body: ApiErrorDto = {
    error: {
      code: "UNEXPECTED_SERVER_ERROR",
      message: `Unexpected error while handling ${context}.`,
      details: {
        context,
      },
      debug: toDebug(error, context),
    },
  };

  return NextResponse.json(body, { status: 500 });
}
