import { useState } from "react"
import { ApiError } from "@/api/client"
import { downloadCatalogSample } from "@/api/catalog"
import {
  completeDraft,
  saveDraft,
  useGenerate,
  usePackage,
  useSubscription,
  type Draft,
} from "./workspaceRepository"
import { titleFor, type WorkspaceUser } from "./useWorkspaceViewModel"

export function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

export function usePackageViewModel(user: WorkspaceUser, key: string) {
  const schema = usePackage(user.owner, user.token, key)
  const [sampleBusy, setSampleBusy] = useState(false)
  const [sampleError, setSampleError] = useState("")
  async function openSample() {
    if (!schema.data) return
    setSampleBusy(true)
    setSampleError("")
    try {
      download(
        await downloadCatalogSample(schema.data.asset.key),
        "Образец.pdf"
      )
    } catch {
      setSampleError(
        "Не удалось скачать образец. Для этой версии он может быть недоступен."
      )
    } finally {
      setSampleBusy(false)
    }
  }
  return { schema, sampleBusy, sampleError, openSample }
}

export function usePackageForm(
  user: WorkspaceUser,
  key: string,
  initial?: Draft
) {
  const { owner, token } = user
  const schema = usePackage(owner, token, key)
  const generation = useGenerate(token)
  const subscription = useSubscription(owner, token)
  const [id] = useState(() => initial?.id ?? crypto.randomUUID())
  const [values, setValues] = useState(initial?.inputs ?? {})
  const [stage, setStage] = useState<"edit" | "review" | "result">("edit")
  const [zip, setZip] = useState<Blob>()
  const [failure, setFailure] = useState("")
  const version = schema.data?.asset.key
  const title = titleFor(schema.data?.title ?? {})
  const sections = schema.data?.form?.sections ?? []
  const inputs = Object.fromEntries(
    sections.flatMap((section) =>
      Object.keys(section.fields).flatMap((field) => {
        const fieldKey = section.key + "." + field
        return values[fieldKey] === undefined
          ? []
          : [[fieldKey, values[fieldKey]]]
      })
    )
  )
  const draft = (schemaKey: string, inputs: Record<string, string>): Draft => ({
    id,
    owner,
    schemaKey,
    title,
    inputs,
    updatedAt: Date.now(),
  })
  function edit(field: string, value: string) {
    if (!version) return
    const next = { ...values, [field]: value }
    setValues(next)
    saveDraft(owner, draft(version, next))
  }
  async function generate() {
    if (!version || generation.isPending) return
    setFailure("")
    try {
      const result = await generation.mutateAsync({
        schemaKey: version,
        inputs,
      })
      setZip(result)
      completeDraft(owner, draft(version, inputs))
      setStage("result")
      generation.reset()
      void subscription.refetch()
    } catch (error) {
      setFailure(
        error instanceof ApiError && error.status === 402
          ? "Для формирования нужна активная подписка."
          : error instanceof ApiError && error.status === 429
            ? "Лимит формирования исчерпан. Форму можно сохранить и продолжить позже."
            : "Не удалось сформировать документы. Проверьте данные или повторите попытку."
      )
    }
  }
  function exportForm() {
    if (version)
      download(
        new Blob([JSON.stringify({ schemaKey: version, inputs }, null, 2)], {
          type: "application/json",
        }),
        "Форма Сделай Доки.json"
      )
  }
  return {
    schema,
    subscription,
    title,
    values,
    sections,
    stage,
    setStage,
    edit,
    zip,
    failure,
    generate,
    exportForm,
    pending: generation.isPending,
  }
}
