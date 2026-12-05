import { Link } from "wouter"
import { useSessionAccount, useSignOut } from "@/auth/sessionRepository"
import { Button } from "@/components/ui/button"

export function HomePage() {
  const { token, account } = useSessionAccount()
  const signOut = useSignOut()
  return (
    <>
      <h1 className="text-3xl font-semibold">Сделай Доки</h1>
      {token ? (
        <div className="mt-4 space-y-3">
          {account.isPending && <p role="status">Загружаем аккаунт…</p>}
          {account.isError && (
            <p role="alert">
              Не удалось загрузить аккаунт. Попробуйте войти снова.
            </p>
          )}
          {account.data && <p>Вы вошли как {account.data.login}.</p>}
          <Button onClick={signOut}>Выйти</Button>
        </div>
      ) : (
        <nav
          className="mt-4 flex flex-wrap items-center gap-4"
          aria-label="Аккаунт"
        >
          <Button render={<Link href="/sign-in" />} nativeButton={false}>
            Войти
          </Button>
          <Link className="underline underline-offset-4" href="/sign-up">
            Создать аккаунт
          </Link>
        </nav>
      )}
    </>
  )
}
