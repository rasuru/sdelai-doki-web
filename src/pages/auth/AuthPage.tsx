import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  LoaderCircle,
  Mail,
} from "lucide-react"
import { useState } from "react"
import { Controller } from "react-hook-form"
import { Link } from "wouter"
import { Checkbox } from "@base-ui/react/checkbox"

import { useAuthViewModel } from "@/auth/useAuthViewModel"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AuthLayout } from "./AuthLayout"

export function AuthPage({ mode }: { mode: "sign-in" | "sign-up" }) {
  const signingUp = mode === "sign-up"
  const { form, submit, pending, registered } = useAuthViewModel(mode)
  const { errors } = form.formState
  const [showPassword, setShowPassword] = useState(false)

  return (
    <AuthLayout>
      <nav className="auth-tabs" aria-label="Доступ к аккаунту">
        <Link href="/sign-in" aria-current={!signingUp ? "page" : undefined}>
          Вход
        </Link>
        <Link href="/sign-up" aria-current={signingUp ? "page" : undefined}>
          Регистрация
        </Link>
      </nav>
      {registered ? (
        <div className="auth-confirmation" role="status">
          <Mail size={24} aria-hidden="true" />
          <h1 id="auth-title">Подтвердите почту</h1>
          <p>
            Откройте ссылку из письма, отправленного на{" "}
            <strong>{form.getValues("email").trim()}</strong>. Если письма нет,
            проверьте папку «Спам».
          </p>
          <Button
            className="auth-submit"
            render={<Link href="/sign-in" />}
            nativeButton={false}
          >
            Перейти ко входу <ArrowRight size={17} />
          </Button>
        </div>
      ) : (
        <>
          <h1 id="auth-title">
            {signingUp ? "Создать аккаунт" : "Войти в аккаунт"}
          </h1>
          <form
            noValidate
            onSubmit={submit}
            className="auth-form"
            aria-busy={pending}
          >
            <div className="auth-field">
              <label htmlFor="auth-username">
                {signingUp ? "Логин" : "Логин или почта"}
              </label>
              <Input
                id="auth-username"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                aria-invalid={!!errors.username}
                aria-describedby={
                  errors.username ? "auth-username-error" : undefined
                }
                {...form.register("username", {
                  validate: (value) => {
                    const name = value.trim()
                    if (!name)
                      return signingUp
                        ? "Введите логин."
                        : "Введите логин или почту."
                    if (name.length > 50)
                      return "Допустимо не более 50 символов."
                    if (signingUp && !/^[a-z0-9_.-]+$/i.test(name))
                      return "Используйте латинские буквы, цифры, точки, дефисы или подчёркивания."
                    return true
                  },
                })}
              />
              {errors.username && (
                <p className="auth-error" id="auth-username-error">
                  {errors.username.message}
                </p>
              )}
            </div>
            {signingUp && (
              <div className="auth-field">
                <label htmlFor="auth-email">Электронная почта</label>
                <Input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  aria-invalid={!!errors.email}
                  aria-describedby={
                    errors.email ? "auth-email-error" : undefined
                  }
                  {...form.register("email", {
                    validate: (value) =>
                      (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) &&
                        value.trim().length <= 254) ||
                      "Введите действующий адрес почты.",
                  })}
                />
                {errors.email && (
                  <p className="auth-error" id="auth-email-error">
                    {errors.email.message}
                  </p>
                )}
              </div>
            )}
            <div className="auth-field">
              <div className="auth-label-row">
                <label htmlFor="auth-password">Пароль</label>
                {!signingUp && (
                  <Link href="/account/reset">Забыли пароль?</Link>
                )}
              </div>
              <div className="relative">
                <Input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  className="pr-12"
                  autoComplete={signingUp ? "new-password" : "current-password"}
                  aria-invalid={!!errors.password}
                  aria-describedby={
                    errors.password || signingUp
                      ? "auth-password-info"
                      : undefined
                  }
                  {...form.register("password", {
                    required: "Введите пароль.",
                    minLength: { value: 4, message: "Минимум 4 символа." },
                    maxLength: {
                      value: 100,
                      message: "Не более 100 символов.",
                    },
                    validate: (value) =>
                      !signingUp ||
                      new TextEncoder().encode(value).length <= 72 ||
                      "Пароль слишком длинный. Сократите его.",
                  })}
                />
                <Button
                  type="button"
                  className="auth-password-toggle"
                  aria-label={
                    showPassword ? "Скрыть пароль" : "Показать пароль"
                  }
                  onClick={() => setShowPassword((show) => !show)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </Button>
              </div>
              {(errors.password || signingUp) && (
                <p
                  className={errors.password ? "auth-error" : "auth-hint"}
                  id="auth-password-info"
                >
                  {errors.password?.message ?? "Минимум 4 символа."}
                </p>
              )}
            </div>
            {!signingUp && (
              <Controller
                name="rememberMe"
                control={form.control}
                render={({ field }) => (
                  <label className="auth-remember">
                    <Checkbox.Root
                      className="auth-checkbox"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      onBlur={field.onBlur}
                      ref={field.ref}
                    >
                      <Checkbox.Indicator>
                        <Check size={14} aria-hidden="true" />
                      </Checkbox.Indicator>
                    </Checkbox.Root>
                    Запомнить меня
                  </label>
                )}
              />
            )}
            {errors.root && (
              <p className="auth-error auth-notice" role="alert">
                {errors.root.message}
              </p>
            )}
            <Button type="submit" disabled={pending} className="auth-submit">
              {pending
                ? signingUp
                  ? "Создаём аккаунт…"
                  : "Входим…"
                : signingUp
                  ? "Зарегистрироваться"
                  : "Войти"}
              {pending ? (
                <LoaderCircle
                  className="motion-safe:animate-spin"
                  size={17}
                  aria-hidden="true"
                />
              ) : (
                <ArrowRight size={17} aria-hidden="true" />
              )}
            </Button>
          </form>
        </>
      )}
    </AuthLayout>
  )
}
