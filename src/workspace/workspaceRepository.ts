import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { create } from "zustand"
import { getCatalog, getPackageSchema } from "@/api/catalog"
import { generateDocumentPackage } from "@/api/documentPackages"
import { getSubscription } from "@/api/subscriptions"
import {
  createRecord,
  deleteRecord,
  listRecords,
  listRecordTypes,
  updateRecord,
} from "@/api/records"
import type { SaveRecordRequest } from "@/api/records"

export type FormFile = { schemaKey: string; inputs: Record<string, string> }
export type AppliedRecord = {
  id: string
  name: string
  section: string
  fields: Record<string, string>
}

export type Draft = FormFile & {
  appliedRecords?: AppliedRecord[]
  id: string
  owner: number
  title: string
  instanceTitle?: string
  updatedAt: number
}
type Recent = {
  id: string
  schemaKey: string
  title: string
  instanceTitle?: string
  at: number
}
type Workspace = {
  favorites: string[]
  drafts: Draft[]
  recent: Recent[]
  resolvedRecordSuggestions?: string[]
}
const empty: Workspace = { favorites: [], drafts: [], recent: [] }
const key = "sdelai-doki.workspace."
const week = 7 * 86_400_000

function read(owner: number): Workspace {
  try {
    const value = JSON.parse(
      localStorage.getItem(key + owner) ?? "null"
    ) as Workspace | null
    if (!value) return empty
    const cutoff = Date.now() - week
    const clean = {
      ...value,
      drafts: value.drafts.filter(
        (draft) => draft.owner === owner && draft.updatedAt > cutoff
      ),
      recent: value.recent.filter((item) => item.at > cutoff),
    }
    if (
      clean.drafts.length !== value.drafts.length ||
      clean.recent.length !== value.recent.length
    ) {
      try {
        localStorage.setItem(key + owner, JSON.stringify(clean))
      } catch {
        /* Storage unavailable. */
      }
    }
    return clean
  } catch {
    return empty
  }
}

const useLocal = create<{
  accounts: Record<number, Workspace>
  unavailable: Record<number, boolean>
}>(() => ({ accounts: {}, unavailable: {} }))

function write(owner: number, change: (workspace: Workspace) => Workspace) {
  const next = change(useLocal.getState().accounts[owner] ?? read(owner))
  let unavailable = false
  try {
    localStorage.setItem(key + owner, JSON.stringify(next))
  } catch {
    unavailable = true
  }
  useLocal.setState((state) => ({
    accounts: { ...state.accounts, [owner]: next },
    unavailable: { ...state.unavailable, [owner]: unavailable },
  }))
}

export function useWorkspaceLocal(owner: number) {
  return useLocal((state) => state.accounts[owner])
}

export function resolveRecordSuggestion(owner: number, type: string) {
  write(owner, (workspace) => ({
    ...workspace,
    resolvedRecordSuggestions: [
      ...new Set([...(workspace.resolvedRecordSuggestions ?? []), type]),
    ],
  }))
}

export function initializeWorkspace(owner: number) {
  const workspace = useLocal.getState().accounts[owner]
  if (!workspace) {
    useLocal.setState((state) => ({
      accounts: { ...state.accounts, [owner]: read(owner) },
    }))
    return
  }
  const cutoff = Date.now() - week
  const drafts = workspace.drafts.filter((draft) => draft.updatedAt > cutoff)
  const recent = workspace.recent.filter((item) => item.at > cutoff)
  if (
    drafts.length !== workspace.drafts.length ||
    recent.length !== workspace.recent.length
  ) {
    write(owner, (state) => ({ ...state, drafts, recent }))
  }
}

export const workspaceEmpty = empty
export const useWorkspaceStorageUnavailable = (owner: number) =>
  useLocal((state) => Boolean(state.unavailable[owner]))

export function toggleFavorite(owner: number, family: string) {
  write(owner, (state) => ({
    ...state,
    favorites: state.favorites.includes(family)
      ? state.favorites.filter((key) => key !== family)
      : [...state.favorites, family],
  }))
}

export function saveDraft(owner: number, draft: Draft) {
  write(owner, (state) => ({
    ...state,
    drafts: [draft, ...state.drafts.filter(({ id }) => id !== draft.id)],
  }))
}

export function discardDraft(owner: number, id: string) {
  write(owner, (state) => ({
    ...state,
    drafts: state.drafts.filter((draft) => draft.id !== id),
  }))
}

export function clearDrafts(owner: number) {
  write(owner, (state) => ({ ...state, drafts: [] }))
  return !useLocal.getState().unavailable[owner]
}

export function completeDraft(owner: number, draft: Draft) {
  write(owner, (state) => ({
    ...state,
    drafts: state.drafts.filter(({ id }) => id !== draft.id),
    recent: [
      {
        id: draft.id,
        schemaKey: draft.schemaKey,
        title: draft.title,
        instanceTitle: draft.instanceTitle,
        at: Date.now(),
      },
      ...state.recent.filter(({ id }) => id !== draft.id),
    ].slice(0, 10),
  }))
}

export function useCatalog(owner: number, token: string) {
  return useQuery({
    queryKey: ["workspace", owner, "catalog"],
    queryFn: () => getCatalog(token),
    retry: false,
  })
}

export function packageQuery(owner: number, token: string, schemaKey: string) {
  return {
    queryKey: ["workspace", owner, "package", schemaKey],
    queryFn: () => getPackageSchema(token, schemaKey),
    retry: false,
    staleTime: 60_000,
  } as const
}

export function usePackage(owner: number, token: string, schemaKey: string) {
  return useQuery(packageQuery(owner, token, schemaKey))
}

export function useGenerate(token: string) {
  return useMutation({
    mutationFn: (form: FormFile) =>
      generateDocumentPackage(token, form.schemaKey, form.inputs),
    gcTime: 0,
  })
}

export function useRecords(owner: number, token: string) {
  const queries = useQueryClient()
  const queryKey = ["workspace", owner, "records"]
  const records = useQuery({
    queryKey,
    queryFn: async () => ({
      records: await listRecords(token),
      types: await listRecordTypes(token),
    }),
    retry: false,
  })
  const refresh = () => queries.invalidateQueries({ queryKey })
  const save = useMutation({
    mutationFn: ({
      id,
      type,
      values,
    }: {
      id?: string
      type: string
      values: SaveRecordRequest
    }) =>
      id ? updateRecord(token, id, values) : createRecord(token, type, values),
    onSuccess: refresh,
    gcTime: 0,
  })
  const remove = useMutation({
    mutationFn: (id: string) => deleteRecord(token, id),
    onSuccess: refresh,
  })
  return { records, save, remove }
}

export function useSubscription(owner: number, token: string) {
  return useQuery({
    queryKey: ["workspace", owner, "subscription"],
    queryFn: () => getSubscription(token),
    retry: false,
  })
}
