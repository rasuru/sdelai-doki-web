import { useState } from "react"
import { Link } from "wouter"
import { ArrowLeft, ArrowRight, Download, FileText, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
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
      draft={workspace.drafts.find(
        (draft) =>
          draft.id === id && draft.updatedAt > Date.now() - 7 * 86_400_000
      )}
    />
  )
}

function OpenDraft({ user, draft }: { user: WorkspaceUser; draft?: Draft }) {
  const [initial] = useState(draft)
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
  const storageUnavailable = useWorkspaceStorageUnavailable(user.owner)
  const status = vm.subscription.data
  const allowed =
    !status ||
    status.generationExempt ||
    (status.active && status.generationsRemainingToday > 0)
  return (
    <>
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
              className="work-form"
              onSubmit={(event) => {
                event.preventDefault()
                vm.setStage("review")
                window.scrollTo(0, 0)
              }}
            >
              {vm.sections.map((section) => (
                <section className="work-panel" key={section.key}>
                  <h2>{titleFor(section.label ?? {})}</h2>
                  <div className="work-fields">
                    {Object.entries(section.fields).map(([key, field]) => {
                      const id = section.key + "." + key
                      return (
                        <label key={id}>
                          {field.label ? titleFor(field.label) : key}
                          {field.required && " *"}
                          <Input
                            type={field.type === "date" ? "date" : "text"}
                            inputMode={
                              field.type === "decimal" ? "decimal" : undefined
                            }
                            pattern={
                              field.type === "decimal"
                                ? "-?[0-9]+([.][0-9]+)?"
                                : undefined
                            }
                            required={field.required}
                            value={vm.values[id] ?? ""}
                            onChange={(event) =>
                              vm.edit(id, event.target.value)
                            }
                          />
                        </label>
                      )
                    })}
                  </div>
                </section>
              ))}
              <div className="work-actions">
                <Button type="submit" className="work-primary">
                  Проверить данные <ArrowRight size={17} />
                </Button>
              </div>
            </form>
          )}
          {vm.stage === "review" && (
            <>
              {vm.sections.map((section) => (
                <section className="work-panel" key={section.key}>
                  <h2>{titleFor(section.label ?? {})}</h2>
                  <dl>
                    {Object.entries(section.fields).map(([key, field]) => (
                      <div className="work-row work-review-row" key={key}>
                        <dt>{field.label ? titleFor(field.label) : key}</dt>
                        <dd>{vm.values[section.key + "." + key] || "—"}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              ))}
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
                  onClick={() => vm.zip && download(vm.zip, vm.title + ".zip")}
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
          )}
        </>
      )}
    </>
  )
}
