import { useQueryClient } from "@tanstack/react-query"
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
  return { catalog, workspace, families, importError, importPending, openFile }
}
