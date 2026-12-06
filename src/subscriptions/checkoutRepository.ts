import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  getPayment,
  openCheckoutSession,
  refreshPayment,
  simulateMockPayment,
} from "@/api/payments"
import type { MockOutcome, Payment } from "@/api/payments"
import { startBasicCheckout } from "@/api/subscriptions"

export type CheckoutAttempt = { key: string; id?: string }

const storageKey = (owner: number) =>
  `sdelai-doki.subscription-checkout.${owner}`
const paymentKey = (owner: number, id: string | undefined) =>
  ["workspace", owner, "subscription-payment", id] as const

export function readAttempt(owner: number): CheckoutAttempt | null {
  try {
    const value: CheckoutAttempt | null = JSON.parse(
      localStorage.getItem(storageKey(owner)) ?? "null"
    )
    return value &&
      typeof value.key === "string" &&
      (value.id === undefined || typeof value.id === "string")
      ? value
      : null
  } catch {
    return null
  }
}

export function writeAttempt(owner: number, attempt: CheckoutAttempt | null) {
  try {
    if (attempt)
      localStorage.setItem(storageKey(owner), JSON.stringify(attempt))
    else localStorage.removeItem(storageKey(owner))
  } catch {
    // Checkout remains available in the current page when storage is blocked.
  }
}

export function isPaymentPending(status?: Payment["status"]) {
  return status === "PENDING" || status === "AUTHORIZED"
}

export function useCheckoutRepository(
  owner: number,
  token: string,
  id?: string
) {
  const queries = useQueryClient()
  const update = (payment: Payment) => {
    queries.setQueryData(paymentKey(owner, payment.id), payment)
  }
  const payment = useQuery({
    queryKey: paymentKey(owner, id),
    queryFn: () => getPayment(token, id!),
    enabled: Boolean(id),
    retry: false,
    refetchInterval: ({ state }) =>
      isPaymentPending(state.data?.status) ? 5_000 : false,
  })
  const start = useMutation({
    mutationFn: (key: string) => startBasicCheckout(token, key),
  })
  const session = useMutation({
    mutationFn: (id: string) => openCheckoutSession(token, id),
    gcTime: 0,
  })
  const refresh = useMutation({
    mutationFn: (id: string) => refreshPayment(token, id),
    onSuccess: update,
  })
  const simulate = useMutation({
    mutationFn: ({ id, outcome }: { id: string; outcome: MockOutcome }) =>
      simulateMockPayment(token, id, outcome),
    onSuccess: update,
  })
  return { payment, start, session, refresh, simulate }
}
