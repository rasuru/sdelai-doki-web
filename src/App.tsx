import { WorkspaceRoutes } from "@/pages/workspace/WorkspaceRoutes"
import { Link, Redirect, Route, Switch } from "wouter"

import { SiteLayout } from "@/components/site/SiteLayout"
import { Button } from "@/components/ui/button"
import { AuthPage } from "@/pages/auth/AuthPage"
import { RecoveryPage } from "@/pages/auth/RecoveryPage"
import { HomePage } from "@/pages/home/HomePage"

export default function App() {
  return (
    <Switch>
      <Route path="/sign-in">
        <AuthPage key="sign-in" mode="sign-in" />
      </Route>
      <Route path="/sign-up">
        <AuthPage key="sign-up" mode="sign-up" />
      </Route>
      <Route path="/account/activate">
        <RecoveryPage key="activate" mode="activate" />
      </Route>
      <Route path="/account/reset">
        <RecoveryPage key="request" mode="request" />
      </Route>
      <Route path="/account/reset/finish">
        <RecoveryPage key="reset" mode="reset" />
      </Route>
      <Route>
        <WorkspaceRoutes
          guest={
            <SiteLayout>
              <Switch>
                <Route path="/" component={HomePage} />
                <Route path="/workspace/*?">
                  <Redirect to="/sign-in" />
                </Route>
                <Route>
                  <h1 className="text-2xl font-semibold">
                    Страница не найдена
                  </h1>
                  <Button
                    className="mt-4"
                    render={<Link href="/" />}
                    nativeButton={false}
                  >
                    На главную
                  </Button>
                </Route>
              </Switch>
            </SiteLayout>
          }
        />
      </Route>
    </Switch>
  )
}
