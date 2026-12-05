import { ArrowRight } from "lucide-react"
import { Link } from "wouter"
import type { RecoveryMode } from "@/auth/sessionRepository"
import { useRecoveryViewModel } from "@/auth/useRecoveryViewModel"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AuthLayout } from "./AuthLayout"

const titles = {
  request: "Восстановить пароль",
  reset: "Задать новый пароль",
  activate: "Подтвердить почту",
}
const statuses = {
  request:
    "Если для этой почты есть активный аккаунт, мы отправим ссылку для смены пароля.",
  reset: "Пароль обновлён. Теперь можно войти с новым паролем.",
  activate: "Почта подтверждена. Теперь можно войти.",
}

export function RecoveryPage({ mode }: { mode: RecoveryMode }) {
  const { form, submit, pending, success, hasKey } = useRecoveryViewModel(mode)
  const { errors } = form.formState
  const validLink = mode === "request" || hasKey
  return (
    <AuthLayout>
      <nav className="auth-tabs" aria-label="Доступ к аккаунту">
        <Link href="/sign-in">Вход</Link>
        <Link href="/sign-up">Регистрация</Link>
      </nav>
      <h1 id="auth-title">{titles[mode]}</h1>
      {success ? (
        <p className="auth-notice" role="status">
          {statuses[mode]}
        </p>
      ) : !validLink ? (
        <p className="auth-notice auth-error" role="alert">
          Ссылка неполная. Откройте ссылку из письма целиком.
        </p>
      ) : (
        <form
          className="auth-form"
          noValidate
          onSubmit={submit}
          aria-busy={pending}
        >
          {mode === "request" && (
            <div className="auth-field">
              <label htmlFor="recovery-email">Электронная почта</label>
              <Input
                id="recovery-email"
                type="email"
                autoComplete="email"
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "recovery-error" : undefined}
                {...form.register("email", {
                  validate: (value) =>
                    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ||
                    "Введите действующий адрес почты.",
                })}
              />
            </div>
          )}
          {mode === "reset" && (
            <div className="auth-field">
              <label htmlFor="recovery-password">Новый пароль</label>
              <Input
                id="recovery-password"
                type="password"
                autoComplete="new-password"
                aria-invalid={!!errors.password}
                aria-describedby={
                  errors.password ? "recovery-error" : undefined
                }
                {...form.register("password", {
                  validate: (value) =>
                    (value.length >= 4 &&
                      new TextEncoder().encode(value).length <= 72) ||
                    "Введите не менее 4 символов. Слишком длинный пароль нужно сократить.",
                })}
              />
            </div>
          )}
          {(errors.email || errors.password) && (
            <p className="auth-error" id="recovery-error">
              {errors.email?.message ?? errors.password?.message}
            </p>
          )}
          {errors.root && (
            <p className="auth-notice auth-error" role="alert">
              {errors.root.message}
            </p>
          )}
          <Button className="auth-submit" type="submit" disabled={pending}>
            {pending
              ? "Отправляем…"
              : mode === "request"
                ? "Отправить ссылку"
                : titles[mode]}
            <ArrowRight size={17} aria-hidden="true" />
          </Button>
        </form>
      )}
      <div className="auth-recovery-links">
        <Link href="/sign-in">Вернуться ко входу</Link>
        {mode === "reset" && (!validLink || errors.root) && (
          <Link href="/account/reset">Запросить новую ссылку</Link>
        )}
      </div>
    </AuthLayout>
  )
}
