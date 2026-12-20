import Link from "next/link"
import { AlertCircle, CalendarClock, CreditCard } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  getMySubscriptions,
  type UserSubscription,
} from "@/services/subscription.services"
import CancelSubscriptionButton from "./CancelSubscriptionButton"

const formatDate = (date: string | null | undefined): string | null => {
  if (!date) return null

  const parsedDate = new Date(date)
  if (Number.isNaN(parsedDate.getTime())) return null

  return parsedDate.toLocaleDateString("en", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })
}

function SubscriptionCard({
  subscription,
}: {
  subscription: UserSubscription
}) {
  const status = subscription.status?.toLowerCase() ?? "status unavailable"
  const isCanceled = status === "canceled" || status === "cancelled"
  const periodEnd = formatDate(subscription.currentPeriodEnd)

  return (
    <article className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold">Subscription</h2>
            <span className="rounded-full border px-3 py-1 text-xs font-medium capitalize">
              {subscription.cancelAtPeriodEnd ? "Cancels at period end" : status}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            Started {formatDate(subscription.createdAt) ?? "date unavailable"}
          </p>
          {periodEnd && (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <CalendarClock className="size-4" aria-hidden="true" />
              Current period ends {periodEnd}
            </p>
          )}
          {subscription.payment && (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <CreditCard className="size-4" aria-hidden="true" />
              {subscription.payment.currency.toUpperCase()}{" "}
              {subscription.payment.amount} · Payment{" "}
              {subscription.payment.status.toLowerCase()}
            </p>
          )}
        </div>
        {!subscription.cancelAtPeriodEnd && !isCanceled && (
          <CancelSubscriptionButton subscriptionId={subscription.id} />
        )}
      </div>
      {subscription.cancelAtPeriodEnd && (
        <p className="mt-4 text-sm text-muted-foreground">
          Your subscription remains active until the end of the current billing
          period.
        </p>
      )}
    </article>
  )
}

export default async function SubscriptionsPage() {
  let subscriptions: UserSubscription[]

  try {
    const response = await getMySubscriptions()
    if (!response.success) {
      throw new Error(response.message || "The subscriptions request failed.")
    }
    subscriptions = response.data ?? []
  } catch (error) {
    console.error("Failed to load subscriptions:", error)
    return (
      <main className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
        <header>
          <h1 className="text-2xl font-bold tracking-tight">
            My Subscriptions
          </h1>
        </header>
        <div
          role="alert"
          className="flex items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-5 text-sm text-destructive"
        >
          <AlertCircle className="size-5 shrink-0" aria-hidden="true" />
          <p>
            Could not load your subscriptions. Please refresh the page or try
            again later.
          </p>
        </div>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-red-600">
          Billing
        </p>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          My Subscriptions
        </h1>
        <p className="text-sm text-muted-foreground">
          View your subscription status and manage renewals.
        </p>
      </header>

      {subscriptions.length === 0 ? (
        <section className="rounded-2xl border bg-card p-8 text-center">
          <CreditCard
            className="mx-auto size-10 text-muted-foreground"
            aria-hidden="true"
          />
          <h2 className="mt-4 text-xl font-semibold">
            You don&apos;t have any subscriptions yet
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Choose a recurring plan to get started.
          </p>
          <Button
            className="mt-6 bg-red-600 text-white hover:bg-red-500"
            nativeButton={false}
            render={<Link href="/plans" />}
          >
            Browse plans
          </Button>
        </section>
      ) : (
        <div className="space-y-4">
          {subscriptions.map((subscription) => (
            <SubscriptionCard
              key={subscription.id}
              subscription={subscription}
            />
          ))}
        </div>
      )}
    </main>
  )
}
