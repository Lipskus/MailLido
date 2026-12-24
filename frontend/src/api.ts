let csrfToken = '';
export class ApiError extends Error {
  status: number;
  constructor(status: number) { super(`Request failed (${status})`); this.status = status; }
}
export async function api<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  if (method !== 'GET' && !csrfToken) {
    const result = await api<{csrfToken: string}>('/auth/csrf/');
    csrfToken = result.csrfToken;
  }
  const response = await fetch(`/api/v1${path}`, {
    method, credentials: 'same-origin', headers: {
      'Content-Type': 'application/json', ...(method !== 'GET' ? {'X-CSRFToken': csrfToken} : {}),
    }, body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) { if (response.status === 403) csrfToken = ''; throw new ApiError(response.status); }
  const data = await response.json();
  if (data.csrfToken) csrfToken = data.csrfToken;
  return data;
}
export type Session = { username: string; workspace: string; role: string; mfa_required?:false };
export type PendingSession = {mfa_required:true;mfa_enrolled:boolean};
