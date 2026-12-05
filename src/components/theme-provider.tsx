import { useLayoutEffect, type ReactNode } from "react"

export function ThemeProvider({ children }: { children: ReactNode }) {
  useLayoutEffect(() => {
    const preference = window.matchMedia("(prefers-color-scheme: dark)")
    const root = document.documentElement
    const applyTheme = () => root.classList.toggle("dark", preference.matches)

    applyTheme()
    preference.addEventListener("change", applyTheme)
    return () => preference.removeEventListener("change", applyTheme)
  }, [])

  return children
}
