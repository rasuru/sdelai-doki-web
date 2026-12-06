import { useQueryClient } from "@tanstack/react-query"
import { Link, Redirect, Route, Switch } from "wouter"
import { ApiError } from "@/api/client"
import { useSessionAccount, useSignOut } from "@/auth/sessionRepository"
import { Button } from "@/components/ui/button"
import { clearDrafts } from "@/workspace/workspaceRepository"
import { WorkspaceAccount } from "./WorkspaceAccount"
import { WorkspaceHome } from "./WorkspaceHome"
import { WorkspaceLayout } from "./WorkspaceLayout"
import {
  WorkspaceDraft,
  WorkspaceForm,
  WorkspacePackage,
} from "./WorkspacePackage"
import { WorkspaceRecords } from "./WorkspaceRecords"

export function WorkspaceRoutes({ guest }: { guest: React.ReactNode }) {
  const { token, account } = useSessionAccount()
  const signOut = useSignOut()
  const queries = useQueryClient()
  if (!token) return guest
  if (account.isPending)
    return (
      <main className="p-6" role="status">
        Загружаем аккаунт…
      </main>
    )
  if (!account.data?.id || account.isError) {
    const expired =
      account.error instanceof ApiError && account.error.status === 401
    return (
      <main className="space-y-3 p-6">
        <p role="alert">
          {expired
            ? "Сеанс завершился. Войдите снова."
            : "Не удалось загрузить аккаунт."}
        </p>
        <div className="flex gap-3">
          {!expired && (
            <Button onClick={() => void account.refetch()}>Повторить</Button>
          )}
          <Button onClick={signOut}>Выйти</Button>
        </div>
      </main>
    )
  }
  const user = {
    owner: account.data.id,
    login: account.data.email ?? account.data.login,
    token,
  }
  const logout = () => {
    if (
      !window.confirm(
        "Выйти из аккаунта? Черновики будут удалены с этого устройства."
      )
    )
      return
    if (!clearDrafts(user.owner))
      window.alert("Не удалось очистить черновики в хранилище браузера.")
    signOut()
    queries.removeQueries({ queryKey: ["workspace", user.owner] })
  }

  return (
    <Switch>
      <Route path="/">
        <WorkspaceLayout active="/" login={user.login} onSignOut={logout} home>
          <WorkspaceHome user={user} />
        </WorkspaceLayout>
      </Route>
      <Route path="/workspace">
        <Redirect to="/" />
      </Route>
      <Route path="/workspace/packages">
        <WorkspaceLayout
          active="/workspace/packages"
          login={user.login}
          onSignOut={logout}
        >
          <WorkspaceHome user={user} catalogOnly />
        </WorkspaceLayout>
      </Route>
      <Route path="/workspace/packages/:family">
        {({ family }) => (
          <WorkspaceLayout
            active="/workspace/packages"
            login={user.login}
            onSignOut={logout}
          >
            <WorkspacePackage key={family} user={user} family={family} />
          </WorkspaceLayout>
        )}
      </Route>
      <Route path="/workspace/forms/:version">
        {({ version }) => (
          <WorkspaceLayout
            active="/workspace/packages"
            login={user.login}
            onSignOut={logout}
          >
            <WorkspaceForm key={version} user={user} version={version} />
          </WorkspaceLayout>
        )}
      </Route>
      <Route path="/workspace/drafts/:id">
        {({ id }) => (
          <WorkspaceLayout active="/" login={user.login} onSignOut={logout}>
            <WorkspaceDraft key={id} user={user} id={id} />
          </WorkspaceLayout>
        )}
      </Route>
      <Route path="/workspace/records">
        <WorkspaceLayout
          active="/workspace/records"
          login={user.login}
          onSignOut={logout}
        >
          <WorkspaceRecords user={user} />
        </WorkspaceLayout>
      </Route>
      <Route path="/workspace/account">
        <WorkspaceLayout active="" login={user.login} onSignOut={logout}>
          <WorkspaceAccount user={user} />
        </WorkspaceLayout>
      </Route>
      <Route>
        <WorkspaceLayout active="" login={user.login} onSignOut={logout}>
          <h1>Страница не найдена</h1>
          <Link className="work-link" href="/">
            На главную
          </Link>
        </WorkspaceLayout>
      </Route>
    </Switch>
  )
}
