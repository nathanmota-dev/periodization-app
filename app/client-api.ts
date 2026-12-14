type ApiIssueDto = {
  message?: string;
};

type ApiErrorBodyDto = {
  error?: {
    code?: string;
    message?: string;
    details?: {
      issues?: ApiIssueDto[];
      activeSessionId?: string;
    };
  };
};

export type ParsedApiError = Error & {
  code?: string;
  details?: NonNullable<ApiErrorBodyDto["error"]>["details"];
  status?: number;
};

const messageByCode: Record<string, string> = {
  AUTH_REQUIRED: "Sua sessão expirou. Entre de novo para continuar.",
  EXERCISE_NOT_FOUND: "Este exercício não está mais disponível.",
  SESSION_EXERCISE_NOT_FOUND: "Este exercício não faz mais parte da sessão.",
  REQUEST_VALIDATION_FAILED: "Confira os valores preenchidos e tente de novo.",
  WORKOUT_SESSION_NOT_FOUND: "Esta sessão não existe mais.",
  WORKOUT_SESSION_NOT_IN_PROGRESS: "Este treino já foi encerrado.",
  WORKOUT_SET_NOT_FOUND: "Esta série já foi removida.",
  WORKOUT_TEMPLATE_NOT_FOUND: "Este treino não existe mais.",
};

/** API messages are in English and meant for developers. */
export function toUserMessage(error: unknown) {
  const { code, status } = error as Partial<ParsedApiError>;

  if (code && messageByCode[code]) {
    return messageByCode[code];
  }

  return status === undefined
    ? "Sem conexão. Confira a internet e tente de novo."
    : "Não foi possível salvar agora. Tente de novo.";
}

export async function parseApiResponse<T>(response: Response): Promise<T> {
  const body = (await response.json().catch(() => null)) as
    | ApiErrorBodyDto
    | T
    | null;

  if (response.ok) {
    return body as T;
  }

  const error = new Error(
    (body as ApiErrorBodyDto | null)?.error?.details?.issues?.[0]?.message ??
      (body as ApiErrorBodyDto | null)?.error?.message ??
      "Não foi possível completar a ação.",
  ) as ParsedApiError;

  error.code = (body as ApiErrorBodyDto | null)?.error?.code;
  error.details = (body as ApiErrorBodyDto | null)?.error?.details;
  error.status = response.status;

  throw error;
}
