const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** NestJS responde los errores como JSON; aquí se extrae solo el mensaje legible. */
function mensajeDeError(body: string): string {
  try {
    const { message } = JSON.parse(body) as { message?: string | string[] };
    if (message) return Array.isArray(message) ? message.join(' ') : message;
  } catch { /* la respuesta no era JSON */ }
  return body;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  });

  if (!response.ok) {
    const body = await response.text();
    throw new ApiError(
      mensajeDeError(body) || `La solicitud a ${path} falló (${response.status}).`,
      response.status,
    );
  }

  const body = await response.text();
  if (!body) {
    return undefined as T;
  }

  if (response.headers.get('content-type')?.includes('application/json')) {
    return JSON.parse(body) as T;
  }

  return body as T;
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, data: unknown) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(data) }),
  patch: <T>(path: string, data: unknown) =>
    request<T>(path, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: (path: string) => request<void>(path, { method: 'DELETE' }),
};
