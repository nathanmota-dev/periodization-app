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
      "Nao foi possivel completar a acao.",
  ) as ParsedApiError;

  error.code = (body as ApiErrorBodyDto | null)?.error?.code;
  error.details = (body as ApiErrorBodyDto | null)?.error?.details;
  error.status = response.status;

  throw error;
}
