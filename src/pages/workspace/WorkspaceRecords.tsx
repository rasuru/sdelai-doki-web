import { useState } from "react"
import { Folder, Plus } from "lucide-react"
import type { RecordType, SavedRecord } from "@/api/records"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useRecordsViewModel } from "@/workspace/useRecordsViewModel"
import type { WorkspaceUser } from "@/workspace/useWorkspaceViewModel"

export function WorkspaceRecords({ user }: { user: WorkspaceUser }) {
  const vm = useRecordsViewModel(user)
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
      {vm.open && vm.records.data && (
        <RecordForm
          key={vm.editing?.id ?? "new"}
          types={vm.records.data.types}
          record={vm.editing}
          busy={vm.saving}
          save={vm.submit}
          close={vm.close}
        />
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

function RecordForm({
  types,
  record,
  busy,
  save,
  close,
}: {
  types: RecordType[]
  record: SavedRecord | null
  busy: boolean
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
  const renderField = ([key, field]: (typeof fields)[number]) => (
    <label key={typeKey + "." + key}>
      {field.label}
      <Input
        name={"value." + key}
        type={field.type === "DATE" ? "date" : "text"}
        required={field.required}
        defaultValue={record?.values[key]}
        placeholder={
          field.optionalOverride ? "Заполнится в форме комплекта" : undefined
        }
      />
    </label>
  )
  return (
    <form
      className="work-panel"
      onSubmit={(event) => {
        event.preventDefault()
        if (!type) return
        const data = new FormData(event.currentTarget)
        const values = Object.fromEntries(
          Object.keys(type.fields).map((key) => [
            key,
            String(data.get("value." + key) ?? ""),
          ])
        )
        void save(type.key, String(data.get("name") ?? "").trim(), values)
      }}
    >
      <h2>{record ? "Редактировать запись" : "Новая запись"}</h2>
      <div className="work-fields">
        {!record && (
          <label>
            Вид записи
            <select
              className="auth-input h-11 rounded border px-3"
              value={typeKey}
              onChange={(event) => setTypeKey(event.target.value)}
            >
              {types.map((type) => (
                <option key={type.key} value={type.key}>
                  {type.label}
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          Название
          <Input
            name="name"
            required
            maxLength={100}
            defaultValue={record?.name}
          />
        </label>
        {fields.filter(([, field]) => !field.optionalOverride).map(renderField)}
      </div>
      {overrides.length > 0 && (
        <details className="package-record-details" key={typeKey}>
          <summary>Подписанты вручную</summary>
          <div className="work-fields">{overrides.map(renderField)}</div>
        </details>
      )}
      <div className="work-row work-controls">
        <Button type="submit" className="work-primary" disabled={busy || !type}>
          {busy ? "Сохраняем…" : "Сохранить"}
        </Button>
        <Button
          type="button"
          className="work-secondary"
          disabled={busy}
          onClick={close}
        >
          Отмена
        </Button>
      </div>
    </form>
  )
}
