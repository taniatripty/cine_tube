import { Suspense } from "react"
import Link from "next/link"
import {
  AlertCircle,
  ArrowUpRight,
  CalendarClock,
  Clapperboard,
  CreditCard,
  Download,
  Sparkles,
} from "lucide-react"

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

const getSecureReceiptUrl = (url: string | null | undefined): string | null => {
  if (!url) return null

  try {
    const parsedUrl = new URL(url)
    return parsedUrl.protocol === "https:" ? parsedUrl.toString() : null
  } catch {
    return null
  }
}

function SubscriptionCard({
  subscription,
}: {
  subscription: UserSubscription
}) {
  const status = subscription.status?.toLowerCase() ?? "status unavailable"
  const isCanceled = status === "canceled" || status === "cancelled"
  const periodEnd = formatDate(subscription.currentPeriodEnd)
  const statusLabel = subscription.cancelAtPeriodEnd
    ? "Cancellation scheduled"
    : status
  const statusClassName = subscription.cancelAtPeriodEnd
    ? "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300"
    : isCanceled
      ? "border-muted bg-muted text-muted-foreground"
      : status === "active"
        ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
        : "border-primary/15 bg-primary/5 text-primary"
  const payments = subscription.payment ?? []

  return (
    <article className="relative overflow-hidden rounded-3xl border bg-card shadow-sm transition-shadow hover:shadow-md">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-red-600 via-rose-500 to-orange-400" />
      <div className="p-5 pt-7 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-red-600/10 text-red-600">
              <Clapperboard className="size-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                CineTube membership
              </p>
              <h3 className="mt-1 text-lg font-semibold tracking-tight">
                Subscription
              </h3>
            </div>
          </div>
          <span
            className={`inline-flex w-fit items-center rounded-full border px-3 py-1.5 text-xs font-semibold capitalize ${statusClassName}`}
          >
            {statusLabel}
          </span>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border bg-muted/30 p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Started
            </p>
            <p className="mt-2 flex items-center gap-2 text-sm font-semibold">
              <CalendarClock
                className="size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              {formatDate(subscription.createdAt) ?? "Date unavailable"}
            </p>
          </div>
          <div className="rounded-2xl border bg-muted/30 p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Current period ends
            </p>
            <p className="mt-2 flex items-center gap-2 text-sm font-semibold">
              <CalendarClock
                className="size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              {periodEnd ?? "Date unavailable"}
            </p>
          </div>
          <div className="rounded-2xl border bg-muted/30 p-4">
            <p className="text-xs font-medium text-muted-foreground">Payments</p>
            <p className="mt-2 flex items-center gap-2 text-sm font-semibold">
              <CreditCard
                className="size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              {payments.length}{" "}
              {payments.length === 1 ? "payment" : "payments"}
            </p>
          </div>
        </div>

        {payments.length > 0 && (
          <div className="mt-5 border-t pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-semibold">Payment history</h4>
              <span className="text-xs text-muted-foreground">
                {payments.length}{" "}
                {payments.length === 1 ? "transaction" : "transactions"}
              </span>
            </div>
            <ul className="mt-3 divide-y rounded-2xl border">
              {payments.map((payment, index) => {
                const currency =
                  typeof payment.currency === "string" &&
                  payment.currency.trim()
                    ? payment.currency.trim().toUpperCase()
                    : null
                const amount =
                  payment.amount != null ? String(payment.amount) : null
                const paymentStatus =
                  typeof payment.status === "string" && payment.status.trim()
                    ? payment.status.trim().toLowerCase()
                    : "status unavailable"
                const paymentStatusClassName =
                  paymentStatus === "paid"
                    ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                    : paymentStatus === "failed" ||
                        paymentStatus === "canceled" ||
                        paymentStatus === "cancelled"
                      ? "border-destructive/20 bg-destructive/10 text-destructive"
                      : "border-muted bg-muted text-muted-foreground"
                const receiptUrl = getSecureReceiptUrl(payment.invoiceUrl)

                return (
                  <li
                    key={payment.id ?? `${subscription.id}-payment-${index}`}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-semibold">
                        {[currency, amount]
                          .filter((detail): detail is string => Boolean(detail))
                          .join(" ") || "Amount unavailable"}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${paymentStatusClassName}`}
                      >
                        {paymentStatus}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                      <span>
                        {formatDate(payment.paidAt ?? payment.createdAt) ??
                          "Date unavailable"}
                      </span>
                      {receiptUrl && (
                        <>
                          <a
                            href={receiptUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-muted-foreground hover:text-foreground"
                          >
                            View receipt
                            <ArrowUpRight
                              className="size-3.5"
                              aria-hidden="true"
                            />
                          </a>
                          <a
                            href={`/api/receipts/download?url=${encodeURIComponent(receiptUrl)}`}
                            className="inline-flex items-center gap-1 font-medium text-red-600 hover:text-red-500"
                          >
                            Download PDF
                            <Download
                              className="size-3.5"
                              aria-hidden="true"
                            />
                          </a>
                        </>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        )}

        {subscription.cancelAtPeriodEnd && (
          <div className="mt-4 flex items-start gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-muted-foreground">
            <AlertCircle
              className="mt-0.5 size-4 shrink-0 text-amber-600"
              aria-hidden="true"
            />
            <p>
              Your subscription remains active until the end of the current
              billing period.
            </p>
          </div>
        )}

        {!subscription.cancelAtPeriodEnd && !isCanceled && (
          <div className="mt-5 flex flex-col gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">
              Manage your renewal preferences at any time.
            </p>
            <CancelSubscriptionButton subscriptionId={subscription.id} />
          </div>
        )}
      </div>
    </article>
  )
}

async function SubscriptionsContent() {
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
      <section
        role="alert"
        className="rounded-3xl border border-destructive/30 bg-destructive/5 p-6 sm:p-8"
      >
        <div className="flex items-start gap-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
            <AlertCircle className="size-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-semibold">Subscriptions unavailable</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Could not load your subscriptions. Please refresh the page or try
              again later.
            </p>
          </div>
        </div>
      </section>
    )
  }

  return (
    <>
      {subscriptions.length === 0 ? (
        <div className="relative overflow-hidden rounded-3xl border bg-card px-6 py-12 text-center sm:px-10">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-red-600/[0.06] via-transparent to-transparent" />
          <div className="relative mx-auto flex size-14 items-center justify-center rounded-2xl bg-red-600/10 text-red-600">
            <CreditCard className="size-7" aria-hidden="true" />
          </div>
          <h2 className="relative mt-5 text-xl font-semibold tracking-tight">
            No subscriptions yet
          </h2>
          <p className="relative mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            Choose a recurring plan to enjoy more of what you love on CineTube.
          </p>
          <Button
            className="relative mt-6 bg-red-600 text-white hover:bg-red-500"
            nativeButton={false}
            render={<Link href="/plans" />}
          >
            <Sparkles aria-hidden="true" />
            Explore plans
          </Button>
        </div>
      ) : (
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">
                Your memberships
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Review your billing details and renewal status.
              </p>
            </div>
            <span className="rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
              {subscriptions.length}{" "}
              {subscriptions.length === 1 ? "subscription" : "subscriptions"}
            </span>
          </div>
          {subscriptions.map((subscription) => (
            <SubscriptionCard
              key={subscription.id}
              subscription={subscription}
            />
          ))}
        </section>
      )}
    </>
  )
}

export default function SubscriptionsPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
      <header className="space-y-2">
        <p className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
          <CreditCard className="size-3.5" aria-hidden="true" />
          Billing & membership
        </p>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          My Subscriptions
        </h1>
        <p className="text-sm text-muted-foreground">
          View your subscription status and manage renewals.
        </p>
      </header>

      <Suspense
        fallback={
          <div
            aria-busy="true"
            className="animate-pulse space-y-4 rounded-3xl border bg-card p-5 sm:p-7"
          >
            <div className="h-5 w-40 rounded bg-muted" />
            <div className="h-4 w-64 max-w-full rounded bg-muted" />
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="h-20 rounded-2xl bg-muted/70" />
              <div className="h-20 rounded-2xl bg-muted/70" />
              <div className="h-20 rounded-2xl bg-muted/70" />
            </div>
          </div>
        }
      >
        <SubscriptionsContent />
      </Suspense>
    </main>
  )
}
