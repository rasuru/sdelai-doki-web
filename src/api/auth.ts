import { ApiError, requestEmpty, requestJson, withQuery } from "@/api/client"

export type AccountProfile = {
  firstName?: string | null
  lastName?: string | null
  email?: string | null
  imageUrl?: string | null
  langKey?: string | null
}

export type RegisterRequest = AccountProfile & {
  login?: string
  email: string
  password: string
}

export type AuthenticateRequest = {
  username: string
  password: string
  rememberMe?: boolean
}

export type AuthenticateResponse = { id_token: string }

export type ManagedAccount = Required<AccountProfile> & {
  id: number | null
  login: string
  activated: boolean
  authorities: string[]
  createdBy: string | null
  createdDate: string | null
  lastModifiedBy: string | null
  lastModifiedDate: string | null
}

export type UpdateAccountRequest = Required<AccountProfile> & {
  login: string
  email: string
}

export function registerAccount(json: RegisterRequest) {
  return requestEmpty("/api/register", { method: "POST", json })
}

export function authenticate(json: AuthenticateRequest) {
  return requestJson<AuthenticateResponse>("/api/authenticate", {
    method: "POST",
    json,
  })
}

export async function isAuthenticated(token?: string): Promise<boolean> {
  try {
    await requestEmpty("/api/authenticate", { token })
    return true
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return false
    throw error
  }
}

export function activateAccount(key: string) {
  return requestEmpty(withQuery("/api/activate", { key }))
}

export function getAccount(token: string) {
  return requestJson<ManagedAccount>("/api/account", { token })
}

export function updateAccount(token: string, json: UpdateAccountRequest) {
  return requestEmpty("/api/account", { token, method: "POST", json })
}

export function changePassword(
  token: string,
  json: { currentPassword: string; newPassword: string }
) {
  return requestEmpty("/api/account/change-password", {
    token,
    method: "POST",
    json,
  })
}

export function requestPasswordReset(email: string) {
  return requestEmpty("/api/account/reset-password/init", {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=UTF-8" },
    body: email,
  })
}

export function finishPasswordReset(json: {
  key: string
  newPassword: string
}) {
  return requestEmpty("/api/account/reset-password/finish", {
    method: "POST",
    json,
  })
}
