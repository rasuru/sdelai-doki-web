import {
  ArrowRight,
  FileUp,
  Folder,
  Star,
  X,
  Clock,
  FileText,
} from "lucide-react"
import { useRef } from "react"
import { Link } from "wouter"
import { Button } from "@/components/ui/button"
import { discardDraft } from "@/workspace/workspaceRepository"
import {
  localDate,
  titleFor,
  useWorkspaceViewModel,
  type WorkspaceUser,
} from "@/workspace/useWorkspaceViewModel"

export function WorkspaceHome({
  user,
  catalogOnly = false,
}: {
  user: WorkspaceUser
  catalogOnly?: boolean
}) {
  const vm = useWorkspaceViewModel(user)
  const fileInput = useRef<HTMLInputElement>(null)
  const favorites = vm.families.filter((family) =>
    vm.workspace.favorites.includes(family.key)
  )
  return (
    <>
      <div className="work-heading">
        <div>
          <h1>{catalogOnly ? "Комплекты" : "Главная"}</h1>
          <p>
            {catalogOnly
              ? "Выберите комплект для вашей задачи."
              : "Подготовьте документы или продолжите начатую форму."}
          </p>
        </div>
        {!catalogOnly && (
          <>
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
              className="work-secondary"
              disabled={vm.importPending}
              onClick={() => fileInput.current?.click()}
            >
              <FileUp size={17} />
              {vm.importPending ? "Открываем…" : "Открыть сохранённую форму"}
            </Button>
          </>
        )}
      </div>
      {vm.importError && (
        <p className="work-notice work-error" role="alert">
          {vm.importError}
        </p>
      )}
      {!catalogOnly && favorites.length > 0 && (
        <section className="work-panel">
          <h2>
            <Star size={17} /> Избранное
          </h2>
          {favorites.map((family) => (
            <div className="work-row" key={family.key}>
              <div className="work-row-title">{titleFor(family.title)}</div>
              <Link
                className="work-link"
                href={`/workspace/forms/${family.selectedVersion.key}`}
              >
                Новая форма <ArrowRight size={16} />
              </Link>
            </div>
          ))}
        </section>
      )}
      {!catalogOnly && vm.workspace.drafts.length > 0 && (
        <section className="work-panel">
          <h2>
            <Clock size={17} /> Черновики
          </h2>
          {vm.workspace.drafts.map((draft) => (
            <div className="work-row" key={draft.id}>
              <div>
                <div className="work-row-title">{draft.title}</div>
                <small>{localDate(draft.updatedAt)} · На этом устройстве</small>
              </div>
              <div className="work-actions">
                <Link
                  className="work-link"
                  href={`/workspace/drafts/${draft.id}`}
                >
                  Продолжить <ArrowRight size={16} />
                </Link>
                <Button
                  className="work-icon"
                  aria-label={`Удалить черновик «${draft.title}»`}
                  onClick={() => {
                    if (window.confirm("Удалить этот черновик с устройства?"))
                      discardDraft(user.owner, draft.id)
                  }}
                >
                  <X size={17} />
                </Button>
              </div>
            </div>
          ))}
        </section>
      )}
      <section className="work-panel">
        <h2>
          <Folder size={17} /> Доступные комплекты
        </h2>
        {vm.catalog.isPending && (
          <p className="work-message" role="status">
            Загружаем комплекты…
          </p>
        )}
        {vm.catalog.isError && (
          <div className="work-message">
            <p role="alert">Не удалось загрузить комплекты.</p>
            <Button
              className="work-secondary"
              onClick={() => void vm.catalog.refetch()}
            >
              Повторить
            </Button>
          </div>
        )}
        {vm.catalog.isSuccess && !vm.families.length && (
          <p className="work-message">Доступных комплектов пока нет.</p>
        )}
        {vm.families.map((family) => (
          <div className="work-row work-package-row" key={family.key}>
            <span className="work-file-icon">
              <FilesIcon />
            </span>
            <div className="work-row-title">{titleFor(family.title)}</div>
            <Link
              className="work-link"
              href={`/workspace/packages/${family.key}`}
            >
              Открыть комплект <ArrowRight size={16} />
            </Link>
          </div>
        ))}
      </section>
      {!catalogOnly && vm.workspace.recent.length > 0 && (
        <section className="work-panel">
          <h2>
            <FileText size={17} /> Недавно сформированные
          </h2>
          {vm.workspace.recent.map((item) => (
            <div className="work-row" key={item.id}>
              <div>
                <div className="work-row-title">{item.title}</div>
                <small>{localDate(item.at)} · На этом устройстве</small>
              </div>
              <Link
                className="work-link"
                href={`/workspace/forms/${item.schemaKey}`}
              >
                Новая форма <ArrowRight size={16} />
              </Link>
            </div>
          ))}
        </section>
      )}
    </>
  )
}

function FilesIcon() {
  return <FileText size={23} aria-hidden="true" />
}
