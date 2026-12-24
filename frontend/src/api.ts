import { z } from "zod";
let csrfToken = "";
export class ApiError extends Error {
  status: number;
  constructor(status: number) {
    super(`Request failed (${status})`);
    this.status = status;
  }
}
export async function api<T>(
  path: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  if (method !== "GET" && !csrfToken) {
    const result = await api<{ csrfToken: string }>("/auth/csrf/");
    csrfToken = result.csrfToken;
  }
  const multipart = body instanceof FormData;
  const response = await fetch(`/api/v1${path}`, {
    method,
    credentials: "same-origin",
    headers: {
      ...(multipart ? {} : { "Content-Type": "application/json" }),
      ...(method !== "GET" ? { "X-CSRFToken": csrfToken } : {}),
    },
    body: multipart
      ? body
      : body === undefined
        ? undefined
        : JSON.stringify(body),
  });
  if (!response.ok) {
    if (response.status === 403) {
      csrfToken = "";
      const error = await response
        .clone()
        .json()
        .catch(() => null);
      if (
        error?.error?.code !== "recent_authentication_required" &&
        !path.startsWith("/auth/") &&
        path !== "/session/"
      )
        window.dispatchEvent(new Event("maillido:permissions-changed"));
    }
    throw new ApiError(response.status);
  }
  if (response.status === 204) return undefined as T;
  const data = await response.json();
  if (data.csrfToken) csrfToken = data.csrfToken;
  return data;
}
export type Session = {
  username: string;
  workspace: string;
  role: string;
  can_export: boolean;
  mfa_enrolled: boolean;
  mfa_required?: false;
};
export type PendingSession = { mfa_required: true; mfa_enrolled: boolean };

export const sessionSchema = z.union([
  z.object({ mfa_required: z.literal(true), mfa_enrolled: z.boolean() }),
  z.object({
    mfa_required: z.literal(false).optional(),
    mfa_enrolled: z.boolean(),
    can_export: z.boolean(),
    username: z.string(),
    workspace: z.string(),
    role: z.enum(["owner", "admin", "member", "viewer"]),
  }),
]);
