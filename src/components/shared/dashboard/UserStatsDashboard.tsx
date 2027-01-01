import Link from "next/link"
import {
  ArrowUpRight,
  BookmarkCheck,
  Clapperboard,
  CreditCard,
  MessageSquare,
  ShieldCheck,
  Star,
  Ticket,
  Users,
} from "lucide-react"

import { UserStatsCharts } from "@/components/shared/dashboard/UserStatsCharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { UserStats } from "@/services/stats.services"

const formatDate = (value: string): string => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "Date unavailable"
  return date.toLocaleDateString("en", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })
}

const formatLabel = (value: string): string =>
  value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ")

const formatAmount = (value: string): string => {
  const amount = Number(value)
  return Number.isFinite(amount)
    ? new Intl.NumberFormat("en", { maximumFractionDigits: 2 }).format(amount)
    : "—"
}

function StatCard({
  title,
  value,
  detail,
  icon: Icon,
  accent,
}: {
  title: string
  value: number
  detail: string
  icon: typeof Users
  accent: string
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
        <div className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <CardTitle className="text-3xl font-semibold tabular-nums">
            {value.toLocaleString()}
          </CardTitle>
        </div>
        <span className={`rounded-xl p-2.5 ${accent}`}>
          <Icon className="size-5" aria-hidden="true" />
        </span>
      </CardHeader>
      <CardContent className="text-xs text-muted-foreground">
        {detail}
      </CardContent>
    </Card>
  )
}

function CountList({
  title,
  counts,
}: {
  title: string
  counts: Record<string, number>
}) {
  const entries = Object.entries(counts)

  return (
    <section>
      <h3 className="mb-3 text-sm font-medium">{title}</h3>
      {entries.length ? (
        <ul className="space-y-2">
          {entries.map(([key, count]) => (
            <li
              key={key}
              className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm"
            >
              <span className="text-muted-foreground">{formatLabel(key)}</span>
              <span className="font-semibold tabular-nums">{count}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-lg border border-dashed px-3 py-4 text-center text-sm text-muted-foreground">
          No details available.
        </p>
      )}
    </section>
  )
}

export function UserStatsDashboard({ stats }: { stats: UserStats }) {
  const cards = [
    {
      title: "Reviews",
      value: stats.contributions.reviews.total,
      detail: `${stats.contributions.reviews.approved} approved · ${stats.contributions.reviews.pending} pending`,
      icon: Star,
      accent: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    },
    {
      title: "Comments",
      value: stats.contributions.comments,
      detail: "Comments shared with the community",
      icon: MessageSquare,
      accent: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
    },
    {
      title: "Watchlist",
      value: stats.engagement.watchlistItems,
      detail: "Titles saved for later",
      icon: BookmarkCheck,
      accent: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
    },
    {
      title: "Media access",
      value: stats.mediaAccess.total,
      detail: "Currently active rentals and purchases",
      icon: Clapperboard,
      accent: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    },
  ]

  return (
    <div className="space-y-8">
      <Card>
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Member since</p>
            <p className="mt-1 font-semibold">
              {formatDate(stats.account.createdAt)}
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400">
            <ShieldCheck className="size-4" aria-hidden="true" />
            {formatLabel(stats.account.status)}
          </span>
        </CardContent>
      </Card>

      <section
        aria-label="Your activity overview"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {cards.map((card) => (
          <StatCard key={card.title} {...card} />
        ))}
      </section>

      <UserStatsCharts charts={stats.charts} />

      <section className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-4">
              <CardTitle className="flex items-center gap-2">
                <CreditCard
                  className="size-4 text-muted-foreground"
                  aria-hidden="true"
                />
                Payments
              </CardTitle>
              <Link
                href="/user/dashboard/myPurchase"
                className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                Purchases
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ["Total", stats.payments.total],
                ["Paid", stats.payments.paid],
                ["Unpaid", stats.payments.unpaid],
                ["Refunded", stats.payments.refunded],
              ].map(([label, count]) => (
                <div key={label} className="rounded-xl bg-muted/60 p-3">
                  <p className="text-xs text-muted-foreground">{label}</p>
                  <p className="mt-1 text-xl font-semibold tabular-nums">
                    {count}
                  </p>
                </div>
              ))}
            </div>
            <div>
              <h3 className="mb-3 text-sm font-medium">
                Paid total by currency
              </h3>
              {stats.payments.paidAmountByCurrency.length ? (
                <ul className="space-y-2">
                  {stats.payments.paidAmountByCurrency.map((amount) => (
                    <li
                      key={amount.currency}
                      className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm"
                    >
                      <span className="text-muted-foreground">
                        {amount.currency}
                      </span>
                      <span className="font-semibold tabular-nums">
                        {formatAmount(amount.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="rounded-lg border border-dashed px-3 py-4 text-center text-sm text-muted-foreground">
                  No paid payments yet.
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Ticket
                className="size-4 text-muted-foreground"
                aria-hidden="true"
              />
              Access &amp; subscriptions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between rounded-xl bg-muted/60 p-3">
              <span className="text-sm text-muted-foreground">
                Active media access
              </span>
              <span className="font-semibold tabular-nums">
                {stats.mediaAccess.total}
              </span>
            </div>
            <CountList
              title="Access by type"
              counts={stats.mediaAccess.byType}
            />
            <div className="flex items-center justify-between rounded-xl bg-muted/60 p-3">
              <span className="text-sm text-muted-foreground">
                Total subscriptions
              </span>
              <span className="font-semibold tabular-nums">
                {stats.subscriptions.total}
              </span>
            </div>
            <CountList
              title="Subscriptions by status"
              counts={stats.subscriptions.byStatus}
            />
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-4">
              <CardTitle className="flex items-center gap-2">
                <Star
                  className="size-4 text-muted-foreground"
                  aria-hidden="true"
                />
                Review status
              </CardTitle>
              <Link
                href="/user/dashboard/review"
                className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                My reviews
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {[
                ["Pending", stats.contributions.reviews.pending],
                ["Approved", stats.contributions.reviews.approved],
                ["Rejected", stats.contributions.reviews.rejected],
                ["Unpublished", stats.contributions.reviews.unpublished],
              ].map(([status, count]) => (
                <li
                  key={status}
                  className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm"
                >
                  <span className="text-muted-foreground">{status}</span>
                  <span className="font-semibold tabular-nums">{count}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-4">
              <CardTitle className="flex items-center gap-2">
                <MessageSquare
                  className="size-4 text-muted-foreground"
                  aria-hidden="true"
                />
                Community activity
              </CardTitle>
              <Link
                href="/user/dashboard/comment"
                className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                My comments
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold tabular-nums">
              {stats.contributions.comments.toLocaleString()}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              comments posted
            </p>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}