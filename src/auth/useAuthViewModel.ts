import { useForm } from "react-hook-form"
import { useLocation } from "wouter"

import { ApiError } from "@/api/client"
import { useRegister, useSignIn } from "@/auth/sessionRepository"

type AuthFields = {
  username: string
  email: string
  password: string
  rememberMe: boolean
}

export function authErrorMessage(error: unknown, fallback: string) {
  if (error instanceof ApiError) {
    const problem = error.problem as { type?: string; message?: string } | null
    if (
      problem?.type?.endsWith("/email-already-used") ||
      problem?.message === "error.emailexists"
    ) {
      return "Эта почта уже используется. Войдите или восстановите пароль."
    }
    if (
      problem?.type?.endsWith("/login-already-used") ||
      problem?.message === "error.userexists"
    ) {
      return "Этот логин уже занят. Выберите другой."
    }
    if (error.status === 403)
      return "Сервер отклонил запрос. Откройте приложение по обычному адресу и попробуйте снова."
    if (error.status === 429)
      return "Слишком много попыток. Попробуйте чуть позже."
  }
  return fallback
}

export function useAuthViewModel(mode: "sign-in" | "sign-up") {
  const signIn = useSignIn()
  const registerAccount = useRegister()
  const [, navigate] = useLocation()
  const form = useForm<AuthFields>({
    defaultValues: { username: "", email: "", password: "", rememberMe: false },
  })
  const submit = form.handleSubmit(async (values) => {
    form.clearErrors("root")
    try {
      if (mode === "sign-in") {
        await signIn.mutateAsync({
          username: values.username.trim(),
          password: values.password,
          rememberMe: values.rememberMe,
        })
        navigate("/", { replace: true })
      } else {
        await registerAccount.mutateAsync({
          email: values.email.trim(),
          password: values.password,
          langKey: "ru",
        })
        form.resetField("password")
      }
    } catch (error) {
      const fallback =
        mode === "sign-in" && error instanceof ApiError && error.status === 401
          ? "Не удалось войти. Проверьте логин и пароль. Если вы только зарегистрировались, подтвердите почту."
          : "Не удалось отправить запрос. Попробуйте ещё раз."
      form.setError("root", { message: authErrorMessage(error, fallback) })
    }
  })

  return {
    form,
    submit,
    pending: signIn.isPending || registerAccount.isPending,
    registered: registerAccount.isSuccess,
  }
}
