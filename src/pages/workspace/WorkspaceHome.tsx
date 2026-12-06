import {
  ArrowRight,
  Clock,
  FileText,
  FileUp,
  Folder,
  Star,
  Trash2,
} from "lucide-react"
import { useRef } from "react"
import { Link } from "wouter"

import type { PackageFamily } from "@/api/catalog"
import { Button } from "@/components/ui/button"
import { discardDraft } from "@/workspace/workspaceRepository"
import {
  localDate,
  titleFor,
  useWorkspaceViewModel,
  type WorkspaceUser,
} from "@/workspace/useWorkspaceViewModel"
import "./workspace-home.css"

export function WorkspaceHome({
  user,
  catalogOnly = false,
}: {
  user: WorkspaceUser
  catalogOnly?: boolean
}) {
  const vm = useWorkspaceViewModel(user)
  const fileInput = useRef<HTMLInputElement>(null)
  const favoriteKeys = new Set(vm.workspace.favorites)
  const ordered = [
    ...vm.families.filter(({ key }) => favoriteKeys.has(key)),
    ...vm.families.filter(({ key }) => !favoriteKeys.has(key)),
  ]

  const catalogFeedback = vm.catalog.isPending ? (
    <p role="status">Загружаем комплекты…</p>
  ) : vm.catalog.isError ? (
    <div className="grid gap-3">
      <p role="alert">Не удалось загрузить комплекты.</p>
      <Button
        className="work-secondary justify-self-start"
        onClick={() => void vm.catalog.refetch()}
      >
        Повторить
      </Button>
    </div>
  ) : !ordered.length ? (
    <p>Доступных комплектов пока нет.</p>
  ) : null

  if (catalogOnly)
    return (
      <>
        <div className="work-heading">
          <h1>Комплекты</h1>
        </div>
        <section className="work-panel" aria-label="Доступные комплекты">
          {catalogFeedback && (
            <div className="work-message">{catalogFeedback}</div>
          )}
          {ordered.map((family) => (
            <div className="work-row work-package-row" key={family.key}>
              <span className="work-file-icon">
                <FileText size={23} aria-hidden="true" />
              </span>
              <h2 className="work-row-title">{titleFor(family.title)}</h2>
              <Link className="work-link" href={packageDetails(family)}>
                Открыть комплект <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          ))}
        </section>
      </>
    )

  const { drafts, recent } = vm.workspace

  return (
    <div className="work-home">
      <header className="desk-toolbar">
        <h1>Рабочая область</h1>
        <input
          ref={fileInput}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={(event) => {
            const file = event.currentTarget.files?.[0]
            event.currentTarget.value = ""
            if (file) void vm.openFile(file)
          }}
        />
        <Button
          className="work-secondary desk-import"
          disabled={vm.importPending}
          onClick={() => fileInput.current?.click()}
        >
          <FileUp size={17} aria-hidden="true" />{" "}
          {vm.importPending ? "Открываем…" : "Открыть сохранённую форму"}
        </Button>
      </header>
      {vm.importError && (
        <p className="work-notice work-error" role="alert">
          {vm.importError}
        </p>
      )}
      <div
        className="desk-grid"
        data-drafts={drafts.length > 0}
        data-recent={recent.length > 0}
      >
        <section className="desk-launcher" aria-labelledby="desk-packages">
          <header className="desk-pane-header">
            <h2 id="desk-packages">
              <Folder size={17} aria-hidden="true" /> Комплекты
            </h2>
            {ordered.length > 0 && (
              <Link href="/workspace/packages" className="desk-catalog-link">
                Весь каталог <ArrowRight size={15} aria-hidden="true" />
              </Link>
            )}
          </header>
          {catalogFeedback && (
            <div className="desk-feedback">{catalogFeedback}</div>
          )}
          {ordered.length > 0 && (
            <ul className="desk-packages" data-single={ordered.length === 1}>
              {ordered.map((family) => {
                const favorite = favoriteKeys.has(family.key)
                return (
                  <li key={family.key}>
                    <PackageIllustration />
                    <div className="desk-package-body">
                      <h3>
                        {titleFor(family.title)}
                        {favorite && (
                          <Star size={14} role="img" aria-label="Избранное" />
                        )}
                      </h3>
                      <div className="desk-package-actions">
                        <Button
                          className="desk-launch-button"
                          render={
                            <Link href={packageStart(family, favorite)} />
                          }
                          nativeButton={false}
                        >
                          {favorite ? "Новая форма" : "Открыть комплект"}{" "}
                          <ArrowRight size={15} aria-hidden="true" />
                        </Button>
                        {favorite && (
                          <Link
                            className="desk-package-details"
                            href={packageDetails(family)}
                          >
                            О комплекте
                          </Link>
                        )}
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        {drafts.length > 0 && (
          <section className="desk-drafts" aria-labelledby="desk-drafts">
            <header className="desk-pane-header">
              <h2 id="desk-drafts">
                <Clock size={17} aria-hidden="true" /> Черновики
              </h2>
              <span>На этом устройстве</span>
            </header>
            <ul className="desk-draft-list">
              {drafts.map((draft) => (
                <li key={draft.id}>
                  <div className="desk-draft-summary">
                    <strong>{draft.instanceTitle ?? "Черновик"}</strong>
                    <small>{draft.title}</small>
                    <time dateTime={new Date(draft.updatedAt).toISOString()}>
                      {localDate(draft.updatedAt)}
                    </time>
                  </div>
                  <div className="desk-draft-actions">
                    <Link
                      className="work-link"
                      href={`/workspace/drafts/${draft.id}`}
                      aria-label={`Продолжить: ${draft.instanceTitle ?? draft.title}`}
                    >
                      Продолжить <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                    <Button
                      className="desk-remove"
                      aria-label={`Удалить черновик «${draft.instanceTitle ?? draft.title}»`}
                      onClick={() => {
                        if (
                          window.confirm("Удалить этот черновик с устройства?")
                        )
                          discardDraft(user.owner, draft.id)
                      }}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {recent.length > 0 && (
          <section className="desk-recent" aria-labelledby="desk-recent">
            <header className="desk-pane-header">
              <h2 id="desk-recent">
                <FileText size={17} aria-hidden="true" /> Недавно сформированные
              </h2>
              <span>На этом устройстве</span>
            </header>
            <ul className="desk-recent-list">
              {recent.map((item) => (
                <li key={item.id}>
                  <div className="desk-draft-summary">
                    <strong>
                      {item.instanceTitle ?? "Номер комплекта не сохранён"}
                    </strong>
                    <small>{item.title}</small>
                  </div>
                  <time dateTime={new Date(item.at).toISOString()}>
                    {localDate(item.at)}
                  </time>
                  <Link
                    className="work-link"
                    href={`/workspace/forms/${encodeURIComponent(item.schemaKey)}`}
                  >
                    Новая форма <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  )
}

function packageDetails(family: PackageFamily) {
  return `/workspace/packages/${encodeURIComponent(family.key)}`
}

function packageStart(family: PackageFamily, favorite: boolean) {
  return favorite
    ? `/workspace/forms/${encodeURIComponent(family.selectedVersion.key)}`
    : packageDetails(family)
}

function PackageIllustration() {
  return (
    <span className="desk-folder" aria-hidden="true">
      <span className="desk-folder-back" />
      <span className="desk-folder-page" />
      <span className="desk-folder-front" />
    </span>
  )
}
