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
import { resolvePackageValues } from "./packageDerivations"
import {
  packageInstanceTitle,
  titleFor,
  type WorkspaceUser,
} from "./useWorkspaceViewModel"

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
  const [appliedRecords, setAppliedRecords] = useState(
    initial?.appliedRecords ?? []
  )
  const [stage, setStage] = useState<"edit" | "review" | "result">("edit")
  const [zip, setZip] = useState<Blob>()
  const [failure, setFailure] = useState("")
  const version = schema.data?.asset.key
  const title = titleFor(schema.data?.title ?? {})
  const sections = schema.data?.form?.sections ?? []
  const recordValues = Object.assign(
    {},
    ...appliedRecords.map((record) => record.fields)
  ) as Record<string, string>
  const sourceValues = { ...recordValues, ...values }
  const effective = resolvePackageValues(sections, sourceValues)
  const inputs = Object.fromEntries(
    Object.entries(effective).filter(([, value]) => value !== "")
  )
  const draft = (
    schemaKey: string,
    inputs: Record<string, string>,
    records = appliedRecords
  ): Draft => ({
    appliedRecords: records,
    id,
    owner,
    schemaKey,
    title,
    instanceTitle: packageInstanceTitle(
      schema.data?.form ?? null,
      resolvePackageValues(
        sections,
        Object.assign({}, ...records.map(({ fields }) => fields), inputs)
      )
    ),
    inputs,
    updatedAt: Date.now(),
  })
  function update(next: Record<string, string>, records = appliedRecords) {
    if (!version) return
    setValues(next)
    setAppliedRecords(records)
    saveDraft(owner, draft(version, next, records))
  }
  function edit(field: string, value: string) {
    update({ ...values, [field]: value })
  }
  function relink(field: string) {
    const next = { ...values }
    delete next[field]
    update(next)
  }
  function applyRecord(
    section: string,
    bindings: Record<string, string>,
    record: { id: string; name: string; values: Record<string, string> }
  ) {
    if (
      appliedRecords.some(
        (item) => item.id === record.id && item.section === section
      )
    )
      return
    const fields = Object.fromEntries(
      Object.entries(bindings).flatMap(([field, source]) => {
        const value = record.values[source]
        return value?.trim() ? [[section + "." + field, value]] : []
      })
    )
    update(values, [
      ...appliedRecords,
      { id: record.id, name: record.name, section, fields },
    ])
  }
  function removeRecord(section: string, id: string) {
    update(
      values,
      appliedRecords.filter(
        (item) => item.section !== section || item.id !== id
      )
    )
  }
  function moveRecord(section: string, id: string, direction: -1 | 1) {
    const next = [...appliedRecords]
    const index = next.findIndex(
      (item) => item.section === section && item.id === id
    )
    if (index < 0) return
    const adjacent =
      direction === -1
        ? next.findLastIndex(
            (item, position) => position < index && item.section === section
          )
        : next.findIndex(
            (item, position) => position > index && item.section === section
          )
    if (adjacent < 0) return
    const current = next[index]
    next[index] = next[adjacent]
    next[adjacent] = current
    update(values, next)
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
        new Blob(
          [
            JSON.stringify(
              { schemaKey: version, inputs: sourceValues },
              null,
              2
            ),
          ],
          {
            type: "application/json",
          }
        ),
        "Форма Сделай Доки.json"
      )
  }
  return {
    schema,
    subscription,
    title,
    values,
    effective,
    sourceValues,
    relink,
    applyRecord,
    appliedRecords,
    removeRecord,
    moveRecord,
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
