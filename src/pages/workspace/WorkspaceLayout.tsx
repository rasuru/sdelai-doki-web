import { ChevronDown, Files, LogOut } from "lucide-react"
import type { ReactNode } from "react"
import { Link } from "wouter"
import { Menu } from "@base-ui/react/menu"
import { Button } from "@/components/ui/button"
import "./workspace.css"

const navigation = [
  ["/", "Главная"],
  ["/workspace/packages", "Комплекты"],
  ["/workspace/records", "Мои данные"],
] as const

export function WorkspaceLayout({
  children,
  active,
  login,
  onSignOut,
  home = false,
}: {
  children: ReactNode
  active: string
  login: string
  onSignOut: () => void
  home?: boolean
}) {
  return (
    <div className={home ? "work-stage work-stage-home" : "work-stage"}>
      <header className="work-header">
        <div className="work-header-inner">
          <Link href="/" className="work-brand">
            <span>
              <Files size={18} aria-hidden="true" />
            </span>
            Сделай Доки
          </Link>
          <nav aria-label="Рабочая область">
            {navigation.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                aria-current={active === href ? "page" : undefined}
              >
                {label}
              </Link>
            ))}
          </nav>
          <Menu.Root>
            <Menu.Trigger render={<Button className="work-profile" />}>
              <span className="work-avatar" aria-hidden="true">
                {login[0]?.toUpperCase()}
              </span>
              <span className="work-login">{login}</span>
              <ChevronDown size={14} aria-hidden="true" />
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Positioner sideOffset={7} align="end" className="z-30">
                <Menu.Popup className="work-menu">
                  <Menu.LinkItem render={<Link href="/workspace/account" />}>
                    Аккаунт и подписка
                  </Menu.LinkItem>
                  <Menu.Item onClick={onSignOut}>
                    <LogOut size={16} aria-hidden="true" /> Выйти
                  </Menu.Item>
                </Menu.Popup>
              </Menu.Positioner>
            </Menu.Portal>
          </Menu.Root>
        </div>
      </header>
      <main className="work-main">{children}</main>
    </div>
  )
}
