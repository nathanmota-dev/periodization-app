import type {
  AdminExerciseResponseDto,
  CreateAdminExercisePayloadDto,
  DeleteAdminExerciseResponseDto,
  ListAdminExercisesQueryDto,
  ListAdminExercisesResponseDto,
  UpdateAdminExercisePayloadDto,
} from "@/lib/admin/dtos";

type ApiIssueDto = {
  message?: string;
};

type ApiErrorBodyDto = {
  error?: {
    message?: string;
    details?: {
      issues?: ApiIssueDto[];
    };
  };
};

async function parseApiResponse<T>(response: Response): Promise<T> {
  const body = (await response.json().catch(() => null)) as
    | ApiErrorBodyDto
    | T
    | null;

  if (response.ok) {
    return body as T;
  }

  const message =
    (body as ApiErrorBodyDto | null)?.error?.details?.issues?.[0]?.message ??
    (body as ApiErrorBodyDto | null)?.error?.message ??
    "Nao foi possivel completar a acao.";

  throw new Error(message);
}

export async function listAdminExercises(
  query: ListAdminExercisesQueryDto,
): Promise<ListAdminExercisesResponseDto> {
  const searchParams = new URLSearchParams();

  if (query.q) {
    searchParams.set("q", query.q);
  }

  if (query.muscleGroup) {
    searchParams.set("muscleGroup", query.muscleGroup);
  }

  if (query.equipment) {
    searchParams.set("equipment", query.equipment);
  }

  if (query.includeArchived) {
    searchParams.set("includeArchived", "true");
  }

  const queryString = searchParams.toString();
  const response = await fetch(
    `/api/admin/exercises${queryString ? `?${queryString}` : ""}`,
  );

  return parseApiResponse<ListAdminExercisesResponseDto>(response);
}

export async function createAdminExercise(
  payload: CreateAdminExercisePayloadDto,
): Promise<AdminExerciseResponseDto> {
  const response = await fetch("/api/admin/exercises", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  return parseApiResponse<AdminExerciseResponseDto>(response);
}

export async function updateAdminExercise(
  exerciseId: string,
  payload: UpdateAdminExercisePayloadDto,
): Promise<AdminExerciseResponseDto> {
  const response = await fetch(`/api/admin/exercises/${exerciseId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  return parseApiResponse<AdminExerciseResponseDto>(response);
}

export async function archiveAdminExercise(
  exerciseId: string,
): Promise<DeleteAdminExerciseResponseDto> {
  const response = await fetch(`/api/admin/exercises/${exerciseId}`, {
    method: "DELETE",
  });

  return parseApiResponse<DeleteAdminExerciseResponseDto>(response);
}
