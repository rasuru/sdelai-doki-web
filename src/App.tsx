import { Link, Route, Switch } from "wouter"

import { SiteLayout } from "@/components/site/SiteLayout"
import { Button } from "@/components/ui/button"
import { HomePage } from "@/pages/home/HomePage"

export default function App() {
  return (
    <SiteLayout>
      <Switch>
        <Route path="/" component={HomePage} />
        <Route>
          <h1 className="text-2xl font-semibold">Страница не найдена</h1>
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
  )
}
