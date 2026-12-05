import type { AccountProfile, ManagedAccount } from "@/api/auth"
import {
  requestEmpty,
  requestJson,
  requestPage,
  type PageQuery,
} from "@/api/client"

export type PublicUser = {
  id: number | null
  login: string | null
}

export type CreateUserRequest = AccountProfile & {
  login: string
  authorities?: string[]
}

export type CreatedUser = Omit<ManagedAccount, "authorities" | "login"> & {
  login: string | null
  resetKey: string | null
  resetDate: string | null
}

export type UpdateUserRequest = AccountProfile & {
  id: number
  login: string
  activated?: boolean
  authorities: string[]
}

export function listPublicUsers(token: string, query: PageQuery = {}) {
  return requestPage<PublicUser>("/api/users", query, token)
}

export function listAdminUsers(token: string, query: PageQuery = {}) {
  return requestPage<ManagedAccount>("/api/admin/users", query, token)
}

export function getAdminUser(token: string, login: string) {
  return requestJson<ManagedAccount>(
    `/api/admin/users/${encodeURIComponent(login)}`,
    { token }
  )
}

export function createAdminUser(token: string, json: CreateUserRequest) {
  return requestJson<CreatedUser>("/api/admin/users", {
    token,
    method: "POST",
    json,
  })
}

export function updateAdminUser(
  token: string,
  json: UpdateUserRequest,
  currentLogin?: string
) {
  const path =
    currentLogin === undefined
      ? "/api/admin/users"
      : (`/api/admin/users/${encodeURIComponent(currentLogin)}` as const)
  return requestJson<ManagedAccount>(path, { token, method: "PUT", json })
}

export function deleteAdminUser(token: string, login: string) {
  return requestEmpty(`/api/admin/users/${encodeURIComponent(login)}`, {
    token,
    method: "DELETE",
  })
}
