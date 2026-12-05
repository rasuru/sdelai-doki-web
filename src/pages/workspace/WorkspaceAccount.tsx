import { CreditCard, UserRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useSubscription } from "@/workspace/workspaceRepository"
import {
  localDate,
  type WorkspaceUser,
} from "@/workspace/useWorkspaceViewModel"

export function WorkspaceAccount({ user }: { user: WorkspaceUser }) {
  const subscription = useSubscription(user.owner, user.token)
  const status = subscription.data
  return (
    <>
      <div className="work-heading">
        <h1>Аккаунт и подписка</h1>
      </div>
      <section className="work-panel">
        <h2>
          <UserRound size={17} /> Аккаунт
        </h2>
        <div className="work-row">
          <span>Логин</span>
          <strong>{user.login}</strong>
        </div>
      </section>
      <section className="work-panel">
        <h2>
          <CreditCard size={17} /> Подписка
        </h2>
        {subscription.isPending && (
          <p className="work-message" role="status">
            Загружаем подписку…
          </p>
        )}
        {subscription.isError && (
          <div className="work-message">
            <p role="alert">Не удалось загрузить подписку.</p>
            <Button onClick={() => void subscription.refetch()}>
              Повторить
            </Button>
          </div>
        )}
        {status && (
          <>
            <div className="work-row">
              <span>{status.tier.name}</span>
              <strong>{status.active ? "Активна" : "Не активна"}</strong>
            </div>
            {status.activeUntil && (
              <div className="work-row">
                <span>Срок действия</span>
                <strong>{localDate(Date.parse(status.activeUntil))}</strong>
              </div>
            )}
            <div className="work-row">
              <span>Доступно сегодня</span>
              <strong>
                {status.generationExempt
                  ? "Без лимита"
                  : status.generationsRemainingToday}
              </strong>
            </div>
          </>
        )}
      </section>
    </>
  )
}
