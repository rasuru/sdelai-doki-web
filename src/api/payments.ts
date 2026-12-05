import { requestJson } from "@/api/client"

export type Payment = {
  id: string
  provider: "HALYK" | "MOCK"
  amount: number
  currency: string
  status: "PENDING" | "AUTHORIZED" | "PAID" | "DECLINED" | "CANCELLED"
  createdAt: string
}

export type CheckoutSession = {
  scriptUrl: string | null
  paymentObject: Record<string, unknown> | null
  mockPaymentId: string | null
}

export type MockOutcome = "APPROVE" | "DECLINE" | "LEAVE_PENDING"

const paymentPath = (id: string) =>
  `/api/payments/${encodeURIComponent(id)}` as const

export function startPayment(token: string, idempotencyKey: string) {
  return requestJson<Payment>("/api/payments", {
    token,
    method: "POST",
    headers: { "Idempotency-Key": idempotencyKey },
  })
}

export function getPayment(token: string, id: string) {
  return requestJson<Payment>(paymentPath(id), { token })
}

export function openCheckoutSession(token: string, id: string) {
  return requestJson<CheckoutSession>(`${paymentPath(id)}/session`, {
    token,
    method: "POST",
  })
}

export function refreshPayment(token: string, id: string) {
  return requestJson<Payment>(`${paymentPath(id)}/refresh`, {
    token,
    method: "POST",
  })
}

export function simulateMockPayment(
  token: string,
  id: string,
  outcome: MockOutcome
) {
  return requestJson<Payment>(`${paymentPath(id)}/mock`, {
    token,
    method: "POST",
    json: { outcome },
  })
}
