import { useState } from "react"
import { ArrowLeft, Folder, Plus } from "lucide-react"
import type { RecordType, SavedRecord } from "@/api/records"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  formatFormDate,
  isFormDate,
  parseFormDate,
} from "@/workspace/formDates"
import { useRecordsViewModel } from "@/workspace/useRecordsViewModel"
import type { WorkspaceUser } from "@/workspace/useWorkspaceViewModel"

export function WorkspaceRecords({ user }: { user: WorkspaceUser }) {
  const vm = useRecordsViewModel(user)
  if (vm.open && vm.records.data) {
    return (
      <RecordForm
        key={vm.editing?.id ?? "new"}
        types={vm.records.data.types}
        record={vm.editing}
        busy={vm.saving}
        failure={vm.failure}
        save={vm.submit}
        close={vm.close}
      />
    )
  }
  return (
    <>
      <div className="work-heading">
        <div>
          <h1>Мои данные</h1>
          <p>Храните сведения, которые вводите повторно.</p>
        </div>
        {vm.records.data?.types.length ? (
          <Button className="work-primary" onClick={() => vm.begin()}>
            <Plus size={17} /> Создать запись
          </Button>
        ) : null}
      </div>
      {vm.failure && (
        <p role="alert" className="work-notice work-error">
          {vm.failure}
        </p>
      )}
      {vm.records.isPending && <p role="status">Загружаем записи…</p>}
      {vm.records.isError && (
        <div className="work-notice">
          <p role="alert">Не удалось загрузить записи.</p>
          <Button onClick={() => void vm.records.refetch()}>Повторить</Button>
        </div>
      )}
      {vm.records.data && !vm.records.data.records.length && !vm.open && (
        <p className="work-notice">Сохранённых записей пока нет.</p>
      )}
      {vm.records.data?.types.map((type) => {
        const records = (vm.records.data?.records ?? []).filter(
          (record) => record.typeKey === type.key
        )
        return (
          records.length > 0 && (
            <section className="work-panel" key={type.key}>
              <h2>
                <Folder size={17} /> {type.label}
              </h2>
              {records.map((record) => (
                <div className="work-row" key={record.id}>
                  <strong>{record.name}</strong>
                  <div className="work-actions">
                    <Button
                      className="work-secondary"
                      onClick={() => vm.begin(record)}
                    >
                      Открыть
                    </Button>
                    <Button
                      className="work-secondary"
                      disabled={vm.removing}
                      onClick={() => {
                        if (window.confirm(`Удалить запись «${record.name}»?`))
                          void vm.discard(record.id)
                      }}
                    >
                      Удалить
                    </Button>
                  </div>
                </div>
              ))}
            </section>
          )
        )
      })}
    </>
  )
}

export function RecordForm({
  types,
  record,
  initialValues = record?.values,
  embedded = false,
  busy,
  failure,
  save,
  close,
}: {
  types: RecordType[]
  record: SavedRecord | null
  initialValues?: Record<string, string>
  embedded?: boolean
  busy: boolean
  failure: string
  save: (
    type: string,
    name: string,
    values: Record<string, string>
  ) => Promise<void>
  close: () => void
}) {
  const [typeKey, setTypeKey] = useState(record?.typeKey ?? types[0]?.key)
  const type = types.find(({ key }) => key === typeKey)
  const fields = Object.entries(type?.fields ?? {})
  const overrides = fields.filter(([, field]) => field.optionalOverride)
  const [error, setError] = useState("")
  const renderField = ([key, field]: (typeof fields)[number]) => {
    const width = recordFieldWidth(typeKey, key, field.type)
    const props = {
      name: "value." + key,
      required: field.required,
      defaultValue:
        field.type === "DATE"
          ? formatFormDate(initialValues?.[key] ?? "")
          : initialValues?.[key],
    }
    return (
      <label
        className="package-field"
        data-width={width}
        key={typeKey + "." + key}
      >
        <span>
          {field.label}
          {field.required && <span aria-hidden="true"> *</span>}
        </span>
        {width === "full" ? (
          <textarea
            {...props}
            className="auth-input package-long-input rounded border focus-visible:ring-2"
          />
        ) : (
          <Input
            {...props}
            inputMode={field.type === "DATE" ? "numeric" : undefined}
            placeholder={field.type === "DATE" ? "дд.мм.гггг" : undefined}
          />
        )}
      </label>
    )
  }
  return (
    <div className="package-page">
      {!embedded && (
        <Button
          type="button"
          className="work-link work-back bg-transparent px-0"
          onClick={close}
          disabled={busy}
        >
          <ArrowLeft size={16} /> К записям
        </Button>
      )}
      <div className="work-heading">
        <h1>{record ? "Редактировать запись" : "Новая запись"}</h1>
      </div>
      <form
        className="work-form package-editor"
        onSubmit={(event) => {
          event.preventDefault()
          if (!type || busy) return
          const form = event.currentTarget
          const data = new FormData(form)
          const name = String(data.get("name") ?? "").trim()
          if (!name) {
            setError("Введите название записи.")
            const input = form.elements.namedItem("name")
            if (input instanceof HTMLElement) input.focus()
            return
          }
          const values: Record<string, string> = {}
          for (const [key, field] of fields) {
            const inputName = "value." + key
            const text = String(data.get(inputName) ?? "").trim()
            const value = field.type === "DATE" ? parseFormDate(text) : text
            if (
              (field.required && !value) ||
              (field.type === "DATE" && value && !isFormDate(value))
            ) {
              setError(
                field.type === "DATE" && value
                  ? `Проверьте дату в поле «${field.label}». Формат: дд.мм.гггг.`
                  : `Заполните поле «${field.label}».`
              )
              const input = form.elements.namedItem(inputName)
              if (input instanceof HTMLElement) input.focus()
              return
            }
            values[key] = value
          }
          setError("")
          void save(type.key, name, values)
        }}
      >
        <section className="package-section">
          <h2>Запись</h2>
          <div className="work-fields package-fields">
            {!record && types.length > 1 && (
              <label className="package-field">
                Вид записи
                <select
                  className="auth-input h-11 rounded border px-3"
                  value={typeKey}
                  onChange={(event) => {
                    setError("")
                    setTypeKey(event.target.value)
                  }}
                >
                  {types.map((type) => (
                    <option key={type.key} value={type.key}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label className="package-field" data-width="full">
              Название записи
              <Input
                name="name"
                required
                maxLength={100}
                defaultValue={record?.name}
              />
            </label>
          </div>
        </section>
        <section className="package-section">
          <h2>{type?.label}</h2>
          <div className="work-fields package-fields">
            {fields
              .filter(([, field]) => !field.optionalOverride)
              .map(renderField)}
          </div>
        </section>
        {overrides.length > 0 && (
          <details className="package-section package-calculated" key={typeKey}>
            <summary>
              Подписанты вручную <small>Дополнительно</small>
            </summary>
            <p className="record-override-note">
              Оставьте поля пустыми, чтобы имена рассчитывались в форме
              комплекта.
            </p>
            <div className="work-fields package-fields">
              {overrides.map(renderField)}
            </div>
          </details>
        )}
        <div className="package-actionbar">
          {(error || failure) && (
            <p className="package-form-error" role="alert">
              {error || failure}
            </p>
          )}
          <Button
            type="button"
            className="work-secondary"
            disabled={busy}
            onClick={close}
          >
            Отмена
          </Button>
          <Button
            type="submit"
            className="work-primary"
            disabled={busy || !type}
          >
            {busy ? "Сохраняем…" : "Сохранить запись"}
          </Button>
        </div>
      </form>
    </div>
  )
}

function recordFieldWidth(
  typeKey: string | undefined,
  key: string,
  type: "DATE" | "TEXT"
) {
  if (type === "DATE") return "compact"
  if (typeKey !== "rental_landlord") return "regular"
  if (["phone", "iinBin", "voucherNumber"].includes(key)) return "compact"
  if (
    [
      "contractName",
      "billingName",
      "address",
      "contractId",
      "bankDetails",
      "identityDocumentNumber",
      "identityDocumentIssuer",
    ].includes(key)
  )
    return "full"
  return "regular"
}
