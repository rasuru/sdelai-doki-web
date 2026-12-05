import { useForm } from "react-hook-form"
import { useSearch } from "wouter"
import { useAccountRecovery, type RecoveryMode } from "./sessionRepository"
import { ApiError } from "@/api/client"
import { authErrorMessage } from "./useAuthViewModel"

export function useRecoveryViewModel(mode: RecoveryMode) {
  const key = new URLSearchParams(useSearch()).get("key")
  const form = useForm({ defaultValues: { email: "", password: "" } })
  const operation = useAccountRecovery(mode, key)
  const submit = form.handleSubmit(async (values) => {
    form.clearErrors("root")
    try {
      await operation.mutateAsync(values)
      form.resetField("password")
    } catch (error) {
      const fallback =
        error instanceof ApiError && mode !== "request"
          ? "Не удалось использовать ссылку. Проверьте, что вы открыли последнее письмо."
          : "Не удалось отправить запрос. Попробуйте ещё раз."
      form.setError("root", { message: authErrorMessage(error, fallback) })
    }
  })
  return {
    form,
    submit,
    pending: operation.isPending,
    success: operation.isSuccess,
    hasKey: Boolean(key),
  }
}
