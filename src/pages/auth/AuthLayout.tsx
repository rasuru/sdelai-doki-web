import { ArrowLeft, Files } from "lucide-react"
import "./auth.css"
import type { ReactNode } from "react"
import { Link } from "wouter"

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="auth-stage">
      <header className="auth-header">
        <Link className="auth-brand" href="/">
          <span className="auth-brand-mark">
            <Files size={18} aria-hidden="true" />
          </span>
          Сделай Доки
        </Link>
        <Link className="auth-home" href="/">
          <ArrowLeft size={16} aria-hidden="true" />
          На главную
        </Link>
      </header>
      <main className="auth-main">
        <div className="auth-frame">
          <aside className="auth-identity">
            <div className="auth-art" aria-hidden="true">
              <div className="auth-sheet auth-sheet-back">
                <span />
                <span />
                <span />
                <b>XLSX</b>
              </div>
              <div className="auth-sheet auth-sheet-front">
                <span />
                <span />
                <span />
                <b>DOCX</b>
              </div>
              <div className="auth-tray" />
            </div>
            <p>
              Одна форма.
              <br />
              Готовый комплект.
            </p>
            <span>Документы Word и Excel в одном архиве.</span>
          </aside>
          <section className="auth-workspace" aria-labelledby="auth-title">
            {children}
          </section>
        </div>
      </main>
    </div>
  )
}
