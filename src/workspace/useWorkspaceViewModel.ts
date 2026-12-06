import { useQueries, useQueryClient } from "@tanstack/react-query"
import type { PackageSchema } from "@/api/catalog"
import { formatFormDate, isFormDate, parseFormDate } from "./formDates"
import { ApiError } from "@/api/client"
import { useEffect, useState } from "react"
import { useLocation } from "wouter"
import {
  initializeWorkspace,
  packageQuery,
  saveDraft,
  useCatalog,
  useWorkspaceLocal,
  workspaceEmpty,
} from "./workspaceRepository"

export type WorkspaceUser = { owner: number; token: string; login: string }
export const titleFor = (title: Record<string, string>) =>
  title.ru ?? Object.values(title)[0] ?? "Комплект документов"
export const localDate = (time: number) =>
  new Intl.DateTimeFormat("ru", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(time)

export function packageInstanceTitle(
  form: PackageSchema["form"],
  values: Record<string, string>
) {
  const title = form?.workspaceTitle
    ?.flatMap(({ field, prefix, format }) => {
      const value = Object.hasOwn(values, field) ? values[field].trim() : ""
      if (!value) return []
      const date = format === "date" ? parseFormDate(value) : undefined
      if (date !== undefined && !isFormDate(date)) return []
      const text = date === undefined ? value : formatFormDate(date)
      const lead = prefix?.ru ?? Object.values(prefix ?? {})[0] ?? ""
      return [lead + text]
    })
    .join(" · ")
  return title || undefined
}

export function useLocalWorkspace(owner: number) {
  useEffect(() => {
    initializeWorkspace(owner)
  }, [owner])
  return useWorkspaceLocal(owner)
}

export function useWorkspaceViewModel({ owner, token }: WorkspaceUser) {
  const queries = useQueryClient()
  const catalog = useCatalog(owner, token)
  const workspace = useLocalWorkspace(owner) ?? workspaceEmpty
  const [, navigate] = useLocation()
  const [importError, setImportError] = useState("")
  const [importPending, setImportPending] = useState(false)
  const legacySchemaKeys = [
    ...new Set(
      workspace.drafts
        .filter(({ instanceTitle }) => !instanceTitle)
        .map(({ schemaKey }) => schemaKey)
    ),
  ]
  const legacySchemas = useQueries({
    queries: legacySchemaKeys.map((key) => packageQuery(owner, token, key)),
  })
  const drafts = workspace.drafts.map((draft) => {
    if (draft.instanceTitle) return draft
    const form =
      legacySchemas[legacySchemaKeys.indexOf(draft.schemaKey)]?.data?.form
    const values = Object.assign(
      {},
      ...(draft.appliedRecords ?? []).map(({ fields }) => fields),
      draft.inputs
    )
    return {
      ...draft,
      instanceTitle: packageInstanceTitle(form ?? null, values),
    }
  })
  const families = catalog.data?.packageSchemas ?? []
  async function openFile(file: File) {
    setImportError("")
    setImportPending(true)
    try {
      if (file.size > 256_000) throw new Error()
      const value = JSON.parse(await file.text())
      if (
        !value ||
        typeof value.schemaKey !== "string" ||
        !/^[a-z0-9_-]+\.v[1-9][0-9]*$/.test(value.schemaKey) ||
        !value.inputs ||
        typeof value.inputs !== "object" ||
        Array.isArray(value.inputs) ||
        Object.values(value.inputs).some((field) => typeof field !== "string")
      )
        throw new Error()
      const schema = await queries.fetchQuery(
        packageQuery(owner, token, value.schemaKey)
      )
      const fields = new Set(
        schema.form?.sections.flatMap((section) =>
          Object.keys(section.fields).map((field) => section.key + "." + field)
        )
      )
      if (
        !schema.form ||
        Object.keys(value.inputs).some((field) => !fields.has(field))
      )
        throw new Error()
      const id = crypto.randomUUID()
      saveDraft(owner, {
        id,
        owner,
        schemaKey: value.schemaKey,
        inputs: value.inputs,
        title: titleFor(schema.title),
        instanceTitle: packageInstanceTitle(schema.form, value.inputs),
        updatedAt: Date.now(),
      })
      navigate("/workspace/drafts/" + id)
    } catch (error) {
      setImportError(
        error instanceof ApiError && error.status === 404
          ? "Версия этого комплекта недоступна."
          : "Не удалось открыть файл. Выберите JSON-файл сохранённой формы «Сделай Доки»."
      )
    } finally {
      setImportPending(false)
    }
  }
  return {
    catalog,
    workspace: { ...workspace, drafts },
    families,
    importError,
    importPending,
    openFile,
  }
}
