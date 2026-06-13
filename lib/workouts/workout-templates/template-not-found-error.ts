import { ApiError } from "@/lib/api/errors";

export function templateNotFoundError(templateId: string) {
  return new ApiError({
    code: "WORKOUT_TEMPLATE_NOT_FOUND",
    message: "The requested workout template was not found.",
    status: 404,
    details: {
      templateId,
    },
  });
}
