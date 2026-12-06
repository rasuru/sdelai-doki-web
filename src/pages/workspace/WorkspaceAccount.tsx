import { ArrowRight, CreditCard, RotateCw, UserRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { isPaymentPending } from "@/subscriptions/checkoutRepository"
import { useCheckoutViewModel } from "@/subscriptions/useCheckoutViewModel"
import {
  localDate,
  type WorkspaceUser,
} from "@/workspace/useWorkspaceViewModel"

export function WorkspaceAccount({ user }: { user: WorkspaceUser }) {
  const checkout = useCheckoutViewModel(user)
  const { subscription, payment, attempt, busy, problem } = checkout
  const current = payment.data
  const pending = isPaymentPending(current?.status)
  const canStart = !attempt?.id || (current && !pending)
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
              <span>Стоимость за месяц</span>
              <strong>
                {formatPrice(status.tier.price, status.tier.currency)}
              </strong>
            </div>
            <div className="work-row">
              <span>Доступно сегодня</span>
              <strong>
                {status.generationExempt
                  ? "Без лимита"
                  : status.generationsRemainingToday}
              </strong>
            </div>
            <div className="work-row work-controls">
              <p>
                {status.tier.generationsPerDay} комплектов в день. Подписка
                продлевается вручную.
              </p>
              {canStart && (
                <Button
                  className="work-primary"
                  disabled={busy}
                  onClick={() => void checkout.begin()}
                >
                  {busy
                    ? "Подготавливаем…"
                    : attempt && !attempt.id
                      ? "Продолжить оплату"
                      : status.active
                        ? "Продлить на месяц"
                        : "Подключить подписку"}
                  <ArrowRight size={17} aria-hidden="true" />
                </Button>
              )}
            </div>
          </>
        )}
      </section>
      {(attempt?.id || problem) && (
        <section className="work-panel" aria-busy={busy}>
          <h2>
            <CreditCard size={17} aria-hidden="true" /> Оплата подписки
          </h2>
          {payment.isPending && attempt?.id && (
            <p className="work-message" role="status">
              Загружаем платёж…
            </p>
          )}
          {payment.isError && !current && (
            <div className="work-message">
              <p role="alert">Не удалось загрузить платёж.</p>
              <Button
                className="work-secondary"
                onClick={() => void payment.refetch()}
              >
                Повторить
              </Button>
            </div>
          )}
          {current && (
            <>
              <div className="work-row">
                <span>{formatPrice(current.amount, current.currency)}</span>
                <strong role="status">{statusText[current.status]}</strong>
              </div>
              {current.provider === "MOCK" && pending && (
                <p className="work-message">
                  Тестовая оплата. Деньги не списываются.
                </p>
              )}
              {current.provider === "HALYK" && pending && checkout.opened && (
                <p className="work-message">
                  Завершите оплату в Halyk ePay. Здесь появится подтверждение
                  банка.
                </p>
              )}
              {pending && (
                <div className="work-row work-controls">
                  {current.status === "PENDING" &&
                    (current.provider === "MOCK" && checkout.opened ? (
                      <>
                        <Button
                          className="work-primary"
                          disabled={busy}
                          onClick={() => void checkout.choose("APPROVE")}
                        >
                          Подтвердить тестовую оплату
                        </Button>
                        <Button
                          className="work-secondary"
                          disabled={busy}
                          onClick={() => void checkout.choose("DECLINE")}
                        >
                          Отклонить платёж
                        </Button>
                      </>
                    ) : (
                      <Button
                        className="work-primary"
                        disabled={busy}
                        onClick={() => void checkout.open()}
                      >
                        {checkout.opened
                          ? "Снова открыть Halyk ePay"
                          : current.provider === "MOCK"
                            ? "Открыть тестовую оплату"
                            : "Открыть Halyk ePay"}
                        <ArrowRight size={17} aria-hidden="true" />
                      </Button>
                    ))}
                  <Button
                    className="work-secondary"
                    disabled={busy}
                    onClick={() => void checkout.verify()}
                  >
                    <RotateCw size={16} aria-hidden="true" /> Проверить статус
                  </Button>
                </div>
              )}
            </>
          )}
          {problem && (
            <p className="work-message work-error" role="alert">
              {problem}
            </p>
          )}
        </section>
      )}
    </>
  )
}

const statusText = {
  PENDING: "Ожидает оплаты",
  AUTHORIZED: "Банк подтверждает платёж",
  PAID: "Оплата подтверждена",
  DECLINED: "Платёж отклонён",
  CANCELLED: "Платёж отменён",
}

function formatPrice(amount: number, currency: string) {
  return new Intl.NumberFormat("ru-KZ", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(amount)
}
