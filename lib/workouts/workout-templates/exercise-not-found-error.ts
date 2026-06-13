import { ApiError } from "@/lib/api/errors";

export function exerciseNotFoundError(exerciseIds: string[]) {
  return new ApiError({
    code: "EXERCISE_NOT_FOUND",
    message: "One or more requested exercises were not found.",
    status: 404,
    details: {
      exerciseIds,
    },
  });
}
