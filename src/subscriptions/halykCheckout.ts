import type { CheckoutSession } from "@/api/payments"

declare global {
  interface Window {
    halyk?: { pay: (payment: Record<string, unknown>) => void }
  }
}

const sandboxScript = "https://test-epay.epayment.kz/payform/payment-api.js"
let loading: Promise<void> | undefined

function loadScript() {
  if (window.halyk?.pay) return Promise.resolve()
  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script")
    const timeout = window.setTimeout(fail, 15_000)
    function fail() {
      clearTimeout(timeout)
      script.remove()
      reject(new Error("Halyk checkout could not load"))
    }
    script.src = sandboxScript
    script.onload = () => {
      if (!window.halyk?.pay) return fail()
      clearTimeout(timeout)
      resolve()
    }
    script.onerror = fail
    document.head.append(script)
  }).catch((error: unknown) => {
    loading = undefined
    throw error
  })
  return loading
}

export async function openHalykCheckout(session: CheckoutSession) {
  if (session.scriptUrl !== sandboxScript || !session.paymentObject) {
    throw new Error("Unexpected Halyk checkout session")
  }
  const { auth } = session.paymentObject
  if (
    !auth ||
    typeof auth !== "object" ||
    !("access_token" in auth) ||
    typeof auth.access_token !== "string" ||
    !auth.access_token.trim()
  ) {
    throw new Error("Halyk checkout token is missing")
  }
  await loadScript()
  const returnUrl = new URL("/workspace/account", window.location.origin).href
  window.halyk!.pay({
    ...session.paymentObject,
    backLink: returnUrl,
    failureBackLink: returnUrl,
    autoBackLink: true,
  })
}
