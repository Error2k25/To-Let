export interface ApiErrorResponse {
  statusCode: number;
  error: string;
  message: string;
  requiresVerification?: boolean;
  phone?: string;
}

export class ApiError extends Error {
  statusCode: number;
  errorName: string;
  requiresVerification?: boolean;
  phone?: string;

  constructor(res: ApiErrorResponse) {
    super(res.message);
    this.name = "ApiError";
    this.statusCode = res.statusCode;
    this.errorName = res.error;
    this.requiresVerification = res.requiresVerification;
    this.phone = res.phone;
  }
}

// All API calls proxy through Next.js rewrites to the Fastify backend on port 3000.
// The backend uses JWT Bearer token auth — the cookie-based session token
// (HttpOnly `tolet_session`) is forwarded as `Authorization: Bearer <token>`.
export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const url = path.startsWith("http") ? path : `/api/v1${path.startsWith("/") ? "" : "/"}${path}`;

  const headers = new Headers(options.headers || {});

  // Only set Content-Type to application/json when there is an actual payload to send,
  // preventing Fastify from rejecting empty DELETE or GET requests with FST_ERR_CTP_EMPTY_JSON_BODY.
  if (options.body != null && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  // Forward the HttpOnly session cookie as a Bearer token to the backend.
  const cookie = typeof document !== "undefined" ? document.cookie : undefined;
  const tokenMatch = cookie?.match(/(?:^|; )\s*tolet_session=([^;]+)/);
  if (tokenMatch && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${tokenMatch[1]}`);
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
      credentials: "include",
    });
  } catch {
    throw new ApiError({
      statusCode: 503,
      error: "Service Unavailable",
      message: "Unable to connect to the server. Please verify your connection.",
    });
  }

  let data: Record<string, unknown> | null = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      data = (await response.json()) as Record<string, unknown>;
    } catch {
      data = null;
    }
  } else {
    const text = await response.text();
    data = text ? { message: text } : null;
  }

  if (!response.ok) {
    const errorPayload: ApiErrorResponse = {
      statusCode: response.status,
      error: typeof data?.error === "string" ? data.error : response.statusText || "Error",
      message:
        typeof data?.message === "string"
          ? data.message
          : Array.isArray(data?.errors) && typeof data.errors[0]?.message === "string"
            ? data.errors[0].message
            : "An unexpected error occurred.",
      requiresVerification: Boolean(data?.requiresVerification),
      phone: typeof data?.phone === "string" ? data.phone : undefined,
    };

    if (response.status === 401 && typeof window !== "undefined") {
      window.dispatchEvent(new Event("tolet:auth-change"));
    }

    throw new ApiError(errorPayload);
  }

  return data as T;
}
