import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { create } from "zustand"

import {
  activateAccount,
  authenticate,
  finishPasswordReset,
  getAccount,
  registerAccount,
  requestPasswordReset,
} from "@/api/auth"
import type { AuthenticateRequest } from "@/api/auth"

const storageKey = "sdelai-doki.session"
const accountKey = ["session", "account"] as const

function readSession() {
  try {
    return (
      sessionStorage.getItem(storageKey) ?? localStorage.getItem(storageKey)
    )
  } catch {
    return null
  }
}

function saveSession(token: string | null, rememberMe = false) {
  try {
    sessionStorage.removeItem(storageKey)
    localStorage.removeItem(storageKey)
    if (token) {
      const storage = rememberMe ? localStorage : sessionStorage
      storage.setItem(storageKey, token)
    }
  } catch {
    // The session stays available in memory if browser storage is blocked.
  }
}

const useSession = create<{ token: string | null }>(() => ({
  token: readSession(),
}))

export function useSessionAccount() {
  const token = useSession((state) => state.token)
  const account = useQuery({
    queryKey: accountKey,
    queryFn: () => getAccount(token!),
    enabled: token !== null,
    staleTime: 60_000,
    retry: false,
  })
  return { token, account }
}

export function useSignIn() {
  const queries = useQueryClient()
  return useMutation({
    mutationFn: async ({
      username,
      password,
      rememberMe,
    }: AuthenticateRequest) => {
      const { id_token } = await authenticate({
        username,
        password,
        rememberMe,
      })
      const account = await getAccount(id_token)
      return { token: id_token, account }
    },
    onSuccess: ({ token, account }, { rememberMe }) => {
      saveSession(token, rememberMe)
      queries.setQueryData(accountKey, account)
      useSession.setState({ token })
    },
    gcTime: 0,
  })
}

export function useRegister() {
  return useMutation({ mutationFn: registerAccount, gcTime: 0 })
}

export function useSignOut() {
  const queries = useQueryClient()
  return () => {
    saveSession(null)
    useSession.setState({ token: null })
    queries.removeQueries({ queryKey: accountKey })
  }
}

export type RecoveryMode = "request" | "reset" | "activate"

export function useAccountRecovery(mode: RecoveryMode, key: string | null) {
  return useMutation({
    mutationFn: async (values: { email: string; password: string }) => {
      if (mode === "request") return requestPasswordReset(values.email.trim())
      if (!key) throw new Error("Missing key")
      if (mode === "activate") return activateAccount(key)
      return finishPasswordReset({ key, newPassword: values.password })
    },
    gcTime: 0,
  })
}
