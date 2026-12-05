import { requestEmpty, requestJson } from "@/api/client"

export type Authority = { name: string }

export function listAuthorities(token: string) {
  return requestJson<Authority[]>("/api/authorities", { token })
}

export function getAuthority(token: string, name: string) {
  return requestJson<Authority>(
    `/api/authorities/${encodeURIComponent(name)}`,
    {
      token,
    }
  )
}

export function createAuthority(token: string, name: string) {
  return requestJson<Authority>("/api/authorities", {
    token,
    method: "POST",
    json: { name },
  })
}

export function updateAuthority(token: string, name: string) {
  return requestJson<Authority>(
    `/api/authorities/${encodeURIComponent(name)}`,
    {
      token,
      method: "PUT",
      json: { name },
    }
  )
}

export function patchAuthority(token: string, name: string) {
  return requestJson<Authority>(
    `/api/authorities/${encodeURIComponent(name)}`,
    {
      token,
      method: "PATCH",
      headers: { "Content-Type": "application/merge-patch+json" },
      json: { name },
    }
  )
}

export function deleteAuthority(token: string, name: string) {
  return requestEmpty(`/api/authorities/${encodeURIComponent(name)}`, {
    token,
    method: "DELETE",
  })
}
