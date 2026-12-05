import type { ReactNode } from "react"

export function SiteLayout({ children }: { children: ReactNode }) {
  return <main className="mx-auto max-w-5xl px-6 py-12">{children}</main>
}
