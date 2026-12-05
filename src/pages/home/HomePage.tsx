import { Link } from "wouter"
import { Button } from "@/components/ui/button"

export function HomePage() {
  return (
    <>
      <h1 className="text-3xl font-semibold">Сделай Доки</h1>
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
    </>
  )
}
