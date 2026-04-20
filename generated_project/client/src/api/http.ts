// Shared HTTP wrapper for API calls.
// - Uses Vite env for API base path (must match Vite proxy and server mount)
// - JSON encoding/decoding
// - Optional bearer token injection

export type ApiError = {
  error: { code: string; message: string; details?: unknown };
};

export const API_BASE = import.meta.env.VITE_API_BASE ?? "/api";

export class ApiException extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(args: {
    status: number;
    code: string;
    message: string;
    details?: unknown;
  }) {
    super(args.message);
    this.name = "ApiException";
    this.status = args.status;
    this.code = args.code;
    this.details = args.details;
  }
}

export async function http<T>(
  path: string,
  options?: {
    method?: string;
    body?: unknown;
    token?: string | null;
    headers?: Record<string, string>;
  }
): Promise<T> {
  const url = `${API_BASE}${path.startsWith("/") ? "" : "/"}${path}`;

  const headers: Record<string, string> = {
    ...(options?.headers ?? {}),
  };

  const hasBody = options && "body" in options && options.body !== undefined;
  if (hasBody) {
    // Only set content-type when we know we're sending JSON.
    // (Callers can still override via options.headers.)
    if (!headers["Content-Type"]) headers["Content-Type"] = "application/json";
  }

  if (options?.token) {
    headers["Authorization"] = `Bearer ${options.token}`;
  }

  const res = await fetch(url, {
    method: options?.method,
    headers,
    body: hasBody ? JSON.stringify(options?.body) : undefined,
  });

  // 204 No Content
  if (res.status === 204) return undefined as T;

  // Attempt to parse JSON for both success and error cases (when present)
  let data: unknown = undefined;
  const contentType = res.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      data = await res.json();
    } catch {
      data = undefined;
    }
  } else {
    // If server returns text on error/success, try to read it for better messages
    try {
      const text = await res.text();
      data = text ? { message: text } : undefined;
    } catch {
      data = undefined;
    }
  }

  if (!res.ok) {
    const maybeApiError = data as Partial<ApiError> | undefined;
    const code =
      maybeApiError?.error?.code ??
      (typeof (data as any)?.code === "string" ? (data as any).code : "HTTP_ERROR");
    const message =
      maybeApiError?.error?.message ??
      (typeof (data as any)?.message === "string" ? (data as any).message : res.statusText);
    const details = maybeApiError?.error?.details ?? (data as any)?.details;

    throw new ApiException({
      status: res.status,
      code,
      message,
      details,
    });
  }

  return data as T;
}
