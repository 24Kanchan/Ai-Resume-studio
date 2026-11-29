export class ApiRequestError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number, code = 'API_ERROR') {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.code = code;
  }
}

export async function apiPost<TResponse>(url: string, body: unknown): Promise<TResponse> {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiRequestError(
      data?.error || `Request failed with status ${response.status}`,
      response.status,
      data?.code || 'API_ERROR'
    );
  }

  return data as TResponse;
}

export async function apiGet<TResponse>(url: string): Promise<TResponse> {
  const response = await fetch(url);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiRequestError(
      data?.error || `Request failed with status ${response.status}`,
      response.status,
      data?.code || 'API_ERROR'
    );
  }
  return data as TResponse;
}
