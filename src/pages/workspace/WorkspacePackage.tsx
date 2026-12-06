import { useId, type ReactNode } from "react"
import {
  formatFormDate,
  isFormDate,
  parseFormDate,
} from "@/workspace/formDates"
import { packageDatePreviews } from "@/workspace/packageDatePreview"
import { useState } from "react"
import { RecordForm } from "./WorkspaceRecords"
import { Link } from "wouter"
import { ArrowLeft, ArrowRight, Download, FileText, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { PackageFormField } from "@/api/catalog"
import { Input } from "@/components/ui/input"
import {
  download,
  usePackageForm,
  usePackageViewModel,
} from "@/workspace/usePackageViewModel"
import {
  useLocalWorkspace,
  titleFor,
  type WorkspaceUser,
} from "@/workspace/useWorkspaceViewModel"
import {
  toggleFavorite,
  resolveRecordSuggestion,
  useRecords,
  useWorkspaceStorageUnavailable,
  type Draft,
} from "@/workspace/workspaceRepository"

const names: Record<string, string> = {
  contract: "Договор",
  acceptance_cert: "Акт приёма-передачи",
  tax_invoice: "Счёт-фактура",
  receipt: "Квитанция",
}
const documentTitle = (key: string) =>
  names[key.replace(/\.v\d+$/, "")] ??
  key.replace(/\.v\d+$/, "").replaceAll("_", " ")

function PackageBack() {
  return (
    <Link className="work-link work-back" href="/workspace/packages">
      <ArrowLeft size={16} /> К комплектам
    </Link>
  )
}

export function WorkspacePackage({
  user,
  family,
}: {
  user: WorkspaceUser
  family: string
}) {
  const { schema, sampleBusy, sampleError, openSample } = usePackageViewModel(
    user,
    family
  )
  const favorite =
    useLocalWorkspace(user.owner)?.favorites.includes(family) ?? false
  return (
    <>
      <PackageBack />
      {schema.isPending ? (
        <p role="status">Загружаем комплект…</p>
      ) : schema.isError ? (
        <div className="work-notice">
          <p role="alert">Не удалось открыть комплект.</p>
          <Button onClick={() => void schema.refetch()}>Повторить</Button>
        </div>
      ) : (
        <>
          <div className="work-heading">
            <div>
              <h1>{titleFor(schema.data.title)}</h1>
              <p>Заполните одну форму для всех документов комплекта.</p>
            </div>
            <Button
              className="work-secondary"
              aria-pressed={favorite}
              onClick={() => toggleFavorite(user.owner, family)}
            >
              <Star size={17} fill={favorite ? "currentColor" : "none"} />{" "}
              {favorite ? "В избранном" : "В избранное"}
            </Button>
          </div>
          <section className="work-panel">
            <h2>
              <FileText size={17} /> Документы в комплекте
            </h2>
            {schema.data.definitions.map((item) => (
              <div className="work-row" key={item.key}>
                {documentTitle(item.key)}
              </div>
            ))}
            <div className="work-row work-controls">
              <Button
                className="work-primary"
                render={
                  <Link href={`/workspace/forms/${schema.data.asset.key}`} />
                }
                nativeButton={false}
              >
                Подготовить документы <ArrowRight size={17} />
              </Button>
              <Button
                className="work-secondary"
                disabled={sampleBusy}
                onClick={() => void openSample()}
              >
                <Download size={17} />
                {sampleBusy ? "Загружаем…" : "Скачать образец PDF"}
              </Button>
            </div>
          </section>
          {sampleError && (
            <p role="alert" className="work-notice work-error">
              {sampleError}
            </p>
          )}
        </>
      )}
    </>
  )
}

export function WorkspaceDraft({
  user,
  id,
}: {
  user: WorkspaceUser
  id: string
}) {
  const workspace = useLocalWorkspace(user.owner)
  if (!workspace) return <p role="status">Открываем черновик…</p>
  return (
    <OpenDraft
      user={user}
      draft={workspace.drafts.find((draft) => draft.id === id)}
    />
  )
}

function OpenDraft({ user, draft }: { user: WorkspaceUser; draft?: Draft }) {
  const [initial] = useState(() =>
    draft && draft.updatedAt > Date.now() - 7 * 86_400_000 ? draft : undefined
  )
  return initial ? (
    <WorkspaceForm user={user} version={initial.schemaKey} initial={initial} />
  ) : (
    <>
      <PackageBack />
      <p role="alert">Черновик недоступен или срок его хранения истёк.</p>
    </>
  )
}

export function WorkspaceForm({
  user,
  version,
  initial,
}: {
  user: WorkspaceUser
  version: string
  initial?: Draft
}) {
  const vm = usePackageForm(user, version, initial)
  const { records, save } = useRecords(user.owner, user.token)
  const workspace = useLocalWorkspace(user.owner)
  const [suggestionKey, setSuggestionKey] = useState<string>()
  const [formError, setFormError] = useState("")
  const fields = vm.sections.flatMap((section) =>
    Object.entries(section.fields).map(([key, field]) => ({
      id: section.key + "." + key,
      key,
      field,
    }))
  )
  const derived = fields.filter(({ field }) => field.derive)
  const overrides = derived.filter(({ id }) =>
    Object.hasOwn(vm.values, id)
  ).length
  const fieldLabel = (id: string) => {
    const target = fields.find((entry) => entry.id === id)
    return target?.field.label
      ? titleFor(target.field.label)
      : (target?.key ?? id)
  }
  const storageUnavailable = useWorkspaceStorageUnavailable(user.owner)
  const status = vm.subscription.data
  const allowed =
    !status ||
    status.generationExempt ||
    (status.active && status.generationsRemainingToday > 0)
  const suggestions = vm.sections.flatMap((section) => {
    const binding = section.record
    if (
      !binding ||
      workspace?.resolvedRecordSuggestions?.includes(binding.type) ||
      records.data?.records.some(({ typeKey }) => typeKey === binding.type)
    )
      return []
    const type = records.data?.types.find(({ key }) => key === binding.type)
    return type ? [{ section, binding, type }] : []
  })
  return (
    <div className="package-page">
      <PackageBack />
      {vm.schema.isPending ? (
        <p role="status">Загружаем форму…</p>
      ) : vm.schema.isError || !vm.sections.length ? (
        <div className="work-notice">
          <p role="alert">Не удалось загрузить эту версию формы.</p>
          <Button onClick={() => void vm.schema.refetch()}>Повторить</Button>
        </div>
      ) : (
        <>
          <div className="work-heading">
            <div>
              <h1>{vm.stage === "result" ? "Документы готовы" : vm.title}</h1>
              <p>
                {vm.stage === "review"
                  ? "Проверьте данные перед формированием."
                  : vm.stage === "result"
                    ? vm.title
                    : storageUnavailable
                      ? "Черновик не удалось сохранить на устройстве."
                      : "Изменения сохраняются в черновике на этом устройстве."}
              </p>
            </div>
          </div>
          {vm.stage === "edit" && (
            <form
              className="work-form package-editor"
              noValidate
              onSubmit={(event) => {
                event.preventDefault()
                const invalid = fields.find(({ id, field }) => {
                  const value = vm.effective[id]?.trim()
                  if (!value) return field.required
                  if (field.type === "date") return !isFormDate(value)
                  return (
                    field.type === "decimal" && !/^-?\d+(\.\d+)?$/.test(value)
                  )
                })
                if (invalid) {
                  setFormError(
                    invalid.field.type === "date" && vm.effective[invalid.id]
                      ? `Проверьте дату в поле «${fieldLabel(invalid.id)}». Формат: дд.мм.гггг.`
                      : `Проверьте поле «${fieldLabel(invalid.id)}».`
                  )
                  const target = event.currentTarget.querySelector(
                    `[data-field-key="${CSS.escape(invalid.id)}"]`
                  )
                  const disclosure = target?.closest("details")
                  if (disclosure) disclosure.open = true
                  target
                    ?.querySelector<HTMLElement>(
                      "input, select, textarea, button"
                    )
                    ?.focus()
                  return
                }
                setFormError("")
                vm.setStage("review")
                window.scrollTo(0, 0)
              }}
            >
              {vm.sections.map((section) => {
                const manual = Object.entries(section.fields).filter(
                  ([, field]) => !field.derive
                )
                const binding = section.record
                const applied = vm.appliedRecords.filter(
                  (record) => record.section === section.key
                )
                const cards =
                  records.data?.records.filter(
                    (record) =>
                      record.typeKey === binding?.type &&
                      !applied.some(({ id }) => id === record.id)
                  ) ?? []
                if (!manual.length) return null
                const renderFields = (entries: typeof manual) =>
                  entries.length > 0 && (
                    <div className="work-fields package-fields">
                      {entries.map(([key, field]) => {
                        const id = section.key + "." + key
                        const source = applied.findLast((record) =>
                          Object.hasOwn(record.fields, id)
                        )
                        return (
                          <PackageField
                            key={id}
                            id={id}
                            label={fieldLabel(id)}
                            field={field}
                            value={vm.effective[id]}
                            previews={packageDatePreviews(
                              field,
                              id,
                              vm.effective
                            )}
                            note={
                              Object.hasOwn(vm.values, id) && source
                                ? "Изменено для этой формы"
                                : source?.name
                            }
                            edit={(value) => vm.edit(id, value)}
                          />
                        )
                      })}
                    </div>
                  )
                return (
                  <section
                    className="package-section"
                    data-compact={
                      !binding &&
                      manual.length === 1 &&
                      manual[0][1].width === "compact"
                        ? ""
                        : undefined
                    }
                    key={section.key}
                  >
                    <h2>{titleFor(section.label ?? {})}</h2>
                    {applied.length > 0 && (
                      <ul
                        className="package-records"
                        aria-label="Применённые записи"
                      >
                        {applied.map((record, index) => (
                          <li key={record.id}>
                            <div>
                              <strong>{record.name}</strong>
                              <small>Применена к форме</small>
                            </div>
                            <div className="package-record-actions">
                              {index > 0 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    vm.moveRecord(section.key, record.id, -1)
                                  }
                                  aria-label={`Переместить выше: ${record.name}`}
                                >
                                  Выше
                                </button>
                              )}
                              {index < applied.length - 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    vm.moveRecord(section.key, record.id, 1)
                                  }
                                  aria-label={`Переместить ниже: ${record.name}`}
                                >
                                  Ниже
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  vm.removeRecord(section.key, record.id)
                                }
                                aria-label={`Убрать из формы: ${record.name}`}
                              >
                                Убрать
                              </button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                    {binding && cards.length > 0 && (
                      <div className="package-add-record">
                        <label>
                          Применить запись
                          <select
                            className="auth-input h-11 rounded border px-3"
                            value=""
                            onChange={(event) => {
                              const card = cards.find(
                                ({ id }) => id === event.target.value
                              )
                              if (card)
                                vm.applyRecord(
                                  section.key,
                                  binding.bindings,
                                  card
                                )
                            }}
                          >
                            <option value="">
                              {applied.length
                                ? "Выбрать ещё одну запись…"
                                : "Выбрать сохранённую запись…"}
                            </option>
                            {cards.map((card) => (
                              <option key={card.id} value={card.id}>
                                {card.name}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>
                    )}
                    {applied.length > 0 &&
                      renderFields(
                        manual.filter(
                          ([key]) =>
                            !applied.some(({ fields }) =>
                              Object.hasOwn(fields, section.key + "." + key)
                            )
                        )
                      )}
                    {binding ? (
                      <details className="package-record-details">
                        <summary>
                          {applied.length
                            ? "Показать поля, заполненные из записей"
                            : "Ввести данные арендодателя"}
                        </summary>
                        {renderFields(
                          applied.length
                            ? manual.filter(([key]) =>
                                applied.some(({ fields }) =>
                                  Object.hasOwn(fields, section.key + "." + key)
                                )
                              )
                            : manual
                        )}
                      </details>
                    ) : (
                      renderFields(manual)
                    )}
                  </section>
                )
              })}
              {derived.length > 0 && (
                <details className="package-section package-calculated">
                  <summary>
                    <span>Расчётные поля</span>
                    <small className="package-advanced-label">
                      Дополнительно
                    </small>
                    {overrides > 0 && <small>Изменено: {overrides}</small>}
                  </summary>
                  <div className="work-fields package-fields">
                    {derived.map(({ id, field }) => {
                      const overridden = Object.hasOwn(vm.values, id)
                      const source = vm.appliedRecords.findLast((record) =>
                        Object.hasOwn(record.fields, id)
                      )
                      return (
                        <PackageField
                          key={id}
                          id={id}
                          label={fieldLabel(id)}
                          field={field}
                          value={vm.effective[id]}
                          previews={packageDatePreviews(
                            field,
                            id,
                            vm.effective
                          )}
                          edit={(value) => vm.edit(id, value)}
                          linked={!overridden}
                          note={
                            overridden
                              ? "Изменено вручную"
                              : source
                                ? `Из записи «${source.name}»`
                                : "Рассчитано автоматически"
                          }
                          action={
                            <button
                              type="button"
                              className="package-text-action"
                              onClick={() => {
                                if (overridden) vm.relink(id)
                                else {
                                  vm.edit(id, vm.effective[id])
                                  requestAnimationFrame(() =>
                                    document
                                      .querySelector<HTMLElement>(
                                        `[data-field-key="${CSS.escape(id)}"] :is(input, textarea, select)`
                                      )
                                      ?.focus()
                                  )
                                }
                              }}
                            >
                              {overridden ? "Сбросить изменение" : "Изменить"}
                            </button>
                          }
                        />
                      )
                    })}
                  </div>
                </details>
              )}
              <div className="package-actionbar">
                {formError && (
                  <p className="package-form-error" role="alert">
                    {formError}
                  </p>
                )}
                <Button type="submit" className="work-primary">
                  Проверить данные <ArrowRight size={17} aria-hidden="true" />
                </Button>
              </div>
            </form>
          )}
          {vm.stage === "review" && (
            <>
              {vm.sections.map((section) => {
                const records = vm.appliedRecords.filter(
                  (record) => record.section === section.key
                )
                const items = (
                  <dl>
                    {Object.entries(section.fields).map(([key, field]) => (
                      <div className="work-row work-review-row" key={key}>
                        <dt>{field.label ? titleFor(field.label) : key}</dt>
                        <dd>
                          <DatePreview
                            previews={packageDatePreviews(
                              field,
                              section.key + "." + key,
                              vm.effective
                            )}
                            fallback={
                              vm.effective[section.key + "." + key] || "—"
                            }
                          />
                        </dd>
                      </div>
                    ))}
                  </dl>
                )
                return (
                  <section className="work-panel" key={section.key}>
                    <h2>{titleFor(section.label ?? {})}</h2>
                    {section.record ? (
                      <details className="package-record-details">
                        <summary>
                          {records.length
                            ? records.map(({ name }) => name).join(", ")
                            : "Посмотреть данные"}
                        </summary>
                        {items}
                      </details>
                    ) : (
                      items
                    )}
                  </section>
                )
              })}
              <section className="work-panel">
                <h2>Будет сформировано</h2>
                {vm.schema.data?.definitions.map((item) => (
                  <div className="work-row" key={item.key}>
                    {documentTitle(item.key)}
                  </div>
                ))}
              </section>
              <p className="work-notice">
                {status?.generationExempt
                  ? "Для вашего аккаунта лимит не применяется."
                  : status?.active && allowed
                    ? `Будет использовано одно формирование. Сейчас доступно: ${status.generationsRemainingToday}.`
                    : "Формирование учитывается в лимите подписки."}
              </p>
              {!allowed && (
                <p className="work-notice">
                  Формирование сейчас недоступно.{" "}
                  <Link className="work-link" href="/workspace/account">
                    Посмотреть подписку
                  </Link>
                </p>
              )}
              {vm.failure && (
                <p className="work-notice work-error" role="alert">
                  {vm.failure}
                </p>
              )}
              <div className="work-actions">
                <Button
                  className="work-secondary"
                  disabled={vm.pending}
                  onClick={() => vm.setStage("edit")}
                >
                  <ArrowLeft size={17} /> К редактированию
                </Button>
                <Button
                  className="work-primary"
                  disabled={vm.pending || !allowed}
                  onClick={() => void vm.generate()}
                >
                  {vm.pending ? "Формируем…" : "Сформировать документы"}{" "}
                  <ArrowRight size={17} />
                </Button>
              </div>
            </>
          )}
          {vm.stage === "result" && vm.zip && (
            <>
              <section className="work-panel">
                <h2>Скачать документы</h2>
                {vm.schema.data?.definitions.map((item) => (
                  <div className="work-row" key={item.key}>
                    {documentTitle(item.key)}
                  </div>
                ))}
                <div className="work-row work-controls">
                  <Button
                    className="work-primary"
                    onClick={() =>
                      vm.zip && download(vm.zip, vm.title + ".zip")
                    }
                  >
                    <Download size={17} /> Скачать комплект ZIP
                  </Button>
                  <Button className="work-secondary" onClick={vm.exportForm}>
                    Сохранить форму JSON
                  </Button>
                  <p>
                    Файл формы содержит введённые данные. Храните его в надёжном
                    месте.
                  </p>
                </div>
              </section>
              {suggestions.map(({ section, binding, type }) => {
                const label = titleFor(section.label ?? {}) || type.label
                if (suggestionKey !== section.key) {
                  return (
                    <section className="work-panel mt-4" key={section.key}>
                      <h2>{label}</h2>
                      <div className="work-row">
                        Сохраните эти сведения, чтобы использовать их в
                        следующем комплекте.
                      </div>
                      <div className="work-row work-controls">
                        <Button
                          className="work-secondary"
                          onClick={() => {
                            save.reset()
                            setSuggestionKey(section.key)
                          }}
                        >
                          Сохранить как запись
                        </Button>
                        <Button
                          className="work-secondary"
                          onClick={() =>
                            resolveRecordSuggestion(user.owner, type.key)
                          }
                        >
                          Не предлагать снова
                        </Button>
                      </div>
                    </section>
                  )
                }
                const initialValues = Object.fromEntries(
                  Object.entries(binding.bindings).flatMap(
                    ([field, target]) => {
                      const definition = type.fields[target]
                      if (!definition) return []
                      const key = section.key + "." + field
                      const values = definition.optionalOverride
                        ? vm.sourceValues
                        : vm.effective
                      return [[target, values[key] ?? ""]]
                    }
                  )
                )
                return (
                  <div className="mt-5" key={section.key}>
                    <RecordForm
                      types={[type]}
                      record={null}
                      initialValues={initialValues}
                      embedded
                      busy={save.isPending}
                      failure={
                        save.isError
                          ? "Не удалось сохранить запись. Попробуйте ещё раз."
                          : ""
                      }
                      close={() => setSuggestionKey(undefined)}
                      save={async (type, name, values) => {
                        try {
                          await save.mutateAsync({
                            type,
                            values: { name, values },
                          })
                          resolveRecordSuggestion(user.owner, type)
                          setSuggestionKey(undefined)
                        } catch {
                          // The editor displays the mutation error.
                        }
                      }}
                    />
                  </div>
                )
              })}
            </>
          )}
        </>
      )}
    </div>
  )
}

function PackageField({
  id,
  label,
  field,
  value,
  edit,
  linked,
  previews,
  note,
  action,
}: {
  id: string
  label: string
  field: PackageFormField
  value: string
  edit: (value: string) => void
  linked?: boolean
  previews: ReturnType<typeof packageDatePreviews>
  note?: string
  action?: ReactNode
}) {
  const inputId = useId()
  const width = field.width ?? (field.type === "text" ? "regular" : "compact")
  return (
    <div className="package-field" data-width={width} data-field-key={id}>
      <label id={inputId + "-label"} htmlFor={linked ? undefined : inputId}>
        {label}
        {field.required && <span aria-hidden="true"> *</span>}
      </label>
      {linked ? (
        <output
          className="package-computed-value"
          aria-labelledby={inputId + "-label"}
        >
          {value
            ? field.type === "date"
              ? formatFormDate(value)
              : value
            : "Пока не рассчитано"}
        </output>
      ) : field.options ? (
        <select
          id={inputId}
          className="auth-input h-11 rounded border px-3"
          value={value}
          onChange={(event) => edit(event.target.value)}
        >
          {!field.options.some((option) => option.value === value) && (
            <option value={value}>{value || "Выберите значение"}</option>
          )}
          {field.options.map((option) => (
            <option key={option.value} value={option.value}>
              {titleFor(option.label)}
            </option>
          ))}
        </select>
      ) : width === "full" && field.type === "text" ? (
        <textarea
          id={inputId}
          className="auth-input package-long-input rounded border focus-visible:ring-[3px]"
          rows={Math.max(2, value.split("\n").length)}
          aria-required={field.required}
          value={value}
          onChange={(event) => edit(event.target.value)}
        />
      ) : (
        <Input
          id={inputId}
          type="text"
          inputMode={
            field.type === "decimal"
              ? "decimal"
              : field.type === "date"
                ? "numeric"
                : undefined
          }
          aria-describedby={previews.length ? inputId + "-preview" : undefined}
          aria-required={field.required}
          placeholder={field.type === "date" ? "дд.мм.гггг" : undefined}
          value={field.type === "date" ? formatFormDate(value) : value}
          onChange={(event) =>
            edit(
              field.type === "date"
                ? parseFormDate(event.target.value)
                : event.target.value
            )
          }
        />
      )}
      {(note || action) && (
        <div className="package-field-meta">
          {note && <span>{note}</span>}
          {action}
        </div>
      )}
      {previews.length > 0 && (
        <div className="package-date-preview" id={inputId + "-preview"}>
          <DatePreview previews={previews} />
        </div>
      )}
    </div>
  )
}

function DatePreview({
  previews,
  fallback,
}: {
  previews: ReturnType<typeof packageDatePreviews>
  fallback?: string
}) {
  if (!previews.length) return fallback
  return (
    <ul className="space-y-0.5">
      {previews.map(({ documents, text }) => (
        <li key={documents + text}>
          {documents}: <strong className="font-semibold">{text}</strong>
        </li>
      ))}
    </ul>
  )
}
