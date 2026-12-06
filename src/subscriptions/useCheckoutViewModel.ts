import { useEffect, useRef, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { ApiError } from "@/api/client"
import type { MockOutcome } from "@/api/payments"
import { useSubscription } from "@/workspace/workspaceRepository"
import type { WorkspaceUser } from "@/workspace/useWorkspaceViewModel"
import {
  readAttempt,
  writeAttempt,
  useCheckoutRepository,
  type CheckoutAttempt,
} from "./checkoutRepository"
import { openHalykCheckout } from "./halykCheckout"

export function useCheckoutViewModel({ owner, token }: WorkspaceUser) {
  const queries = useQueryClient()
  const subscription = useSubscription(owner, token)
  const [attempt, setAttempt] = useState(() => readAttempt(owner))
  const [problem, setProblem] = useState("")
  const [opened, setOpened] = useState(false)
  const [busy, setBusy] = useState(false)
  const locked = useRef(false)
  const { payment, start, session, refresh, simulate } = useCheckoutRepository(
    owner,
    token,
    attempt?.id
  )
  const paidId = payment.data?.status === "PAID" ? payment.data.id : undefined

  useEffect(() => {
    if (paidId)
      void queries.invalidateQueries({
        queryKey: ["workspace", owner, "subscription"],
      })
  }, [paidId, owner, queries])

  function save(value: CheckoutAttempt | null) {
    writeAttempt(owner, value)
    setAttempt(value)
  }

  async function run(action: () => Promise<unknown>, fallback: string) {
    if (locked.current) return
    locked.current = true
    setBusy(true)
    setProblem("")
    try {
      await action()
    } catch (error) {
      setProblem(
        error instanceof ApiError && error.status === 503
          ? "Платёжный сервис временно недоступен. Попробуйте ещё раз."
          : fallback
      )
    } finally {
      locked.current = false
      setBusy(false)
    }
  }

  function begin() {
    return run(async () => {
      setOpened(false)
      // Keep the same key when a request may have reached the server before failing.
      const key = attempt && !attempt.id ? attempt.key : crypto.randomUUID()
      save({ key })
      const { paymentId } = await start.mutateAsync(key)
      save({ key, id: paymentId })
    }, "Не удалось начать оплату. Попробуйте ещё раз.")
  }

  function open() {
    if (!attempt?.id) return
    const id = attempt.id
    return run(async () => {
      const checkout = await session.mutateAsync(id)
      if (checkout.mockPaymentId !== id) await openHalykCheckout(checkout)
      setOpened(true)
      session.reset()
    }, "Не удалось открыть форму оплаты. Повторите попытку или проверьте статус.")
  }

  function verify() {
    if (!attempt?.id) return
    const id = attempt.id
    return run(
      () => refresh.mutateAsync(id),
      "Не удалось проверить статус. Попробуйте ещё раз."
    )
  }

  function choose(outcome: MockOutcome) {
    if (!attempt?.id) return
    const id = attempt.id
    return run(
      () => simulate.mutateAsync({ id, outcome }),
      "Не удалось обновить тестовый платёж."
    )
  }

  return {
    subscription,
    attempt,
    payment,
    busy,
    opened,
    problem,
    begin,
    open,
    verify,
    choose,
  }
}
