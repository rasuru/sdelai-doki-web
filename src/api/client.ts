const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "").replace(
  /\/+$/,
  ""
)

type ApiOptions = Omit<RequestInit, "body"> & {
  token?: string
  json?: unknown
}

export class ApiError extends Error {
  readonly status: number
  readonly problem: unknown

  constructor(status: number, problem: unknown) {
    super(`API request failed (${status})`)
    this.name = "ApiError"
    this.status = status
    this.problem = problem
  }
}

export async function request(
  path: `/api/${string}`,
  options: ApiOptions = {}
) {
  const { token, json, ...init } = options
  const headers = new Headers(init.headers)

  if (token) headers.set("Authorization", `Bearer ${token}`)
  if (json !== undefined) headers.set("Content-Type", "application/json")

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
    body: json === undefined ? undefined : JSON.stringify(json),
  })

  if (!response.ok) {
    const problem: unknown = await response.json().catch(() => undefined)
    throw new ApiError(response.status, problem)
  }

  return response
}

export async function requestJson<T>(
  path: `/api/${string}`,
  options?: ApiOptions
) {
  return (await request(path, options)).json() as Promise<T>
}

export async function requestEmpty(
  path: `/api/${string}`,
  options?: ApiOptions
) {
  await request(path, options)
}

export async function requestFile(
  path: `/api/${string}`,
  options?: ApiOptions
) {
  return (await request(path, options)).blob()
}
