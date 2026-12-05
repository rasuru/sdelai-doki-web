const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "").replace(
  /\/+$/,
  ""
)

type ApiPath = `/api/${string}`

type ApiOptions = RequestInit & {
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

export async function request(path: ApiPath, options: ApiOptions = {}) {
  const { token, json, body, ...init } = options
  const headers = new Headers(init.headers)

  if (token) headers.set("Authorization", `Bearer ${token}`)
  if (json !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json")
  }

  const response = await fetch(apiUrl(path), {
    ...init,
    headers,
    body: json === undefined ? body : JSON.stringify(json),
  })

  if (!response.ok) {
    const problem: unknown = await response.json().catch(() => undefined)
    throw new ApiError(response.status, problem)
  }

  return response
}

export async function requestJson<T>(path: ApiPath, options?: ApiOptions) {
  return (await request(path, options)).json() as Promise<T>
}

export async function requestEmpty(path: ApiPath, options?: ApiOptions) {
  await request(path, options)
}

export async function requestFile(path: ApiPath, options?: ApiOptions) {
  return (await request(path, options)).blob()
}

export function apiUrl(path: ApiPath) {
  return `${API_BASE_URL}${path}`
}

type QueryValue = string | number | boolean | readonly string[] | undefined

export function withQuery(
  path: ApiPath,
  query: Record<string, QueryValue>
): ApiPath {
  const params = new URLSearchParams()

  for (const [key, value] of Object.entries(query)) {
    if (value === undefined) continue
    if (typeof value === "object") {
      for (const item of value) params.append(key, item)
    } else {
      params.set(key, String(value))
    }
  }

  const search = params.toString()
  return search ? `${path}?${search}` : path
}

export type PageQuery = {
  page?: number
  size?: number
  sort?: readonly string[]
}

export type Page<T> = {
  items: T[]
  totalCount: number | null
  linkHeader: string | null
}

export async function requestPage<T>(
  path: ApiPath,
  query: PageQuery,
  token: string
): Promise<Page<T>> {
  const response = await request(withQuery(path, query), { token })
  const header = response.headers.get("X-Total-Count")
  const total = header !== null && /^\d+$/.test(header) ? Number(header) : NaN

  return {
    items: (await response.json()) as T[],
    totalCount: Number.isSafeInteger(total) ? total : null,
    linkHeader: response.headers.get("Link"),
  }
}
