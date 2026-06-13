import { ApiError } from "@/lib/api/errors";

export function invalidTemplateExercisesError(
  message: string,
  details?: Record<string, unknown>,
) {
  return new ApiError({
    code: "INVALID_TEMPLATE_EXERCISES",
    message,
    status: 422,
    details,
  });
}
