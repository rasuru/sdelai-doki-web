import { requestJson } from "@/api/client"

export type SubscriptionTier = {
  key: string
  name: string
  generationsPerDay: number
  price: number
  currency: string
}

export type Subscription = {
  tier: SubscriptionTier
  active: boolean
  activeUntil: string | null
  generationsRemainingToday: number
  resetsAt: string
  generationExempt: boolean
}

export function listSubscriptionTiers(token: string) {
  return requestJson<SubscriptionTier[]>("/api/subscriptions/tiers", { token })
}

export function getSubscription(token: string) {
  return requestJson<Subscription>("/api/subscriptions/me", { token })
}

export function startBasicCheckout(token: string, idempotencyKey: string) {
  return requestJson<{ paymentId: string }>(
    "/api/subscriptions/basic/checkout",
    {
      token,
      method: "POST",
      headers: { "Idempotency-Key": idempotencyKey },
    }
  )
}
