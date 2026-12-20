import Link from "next/link"
import {
  ArrowUpRight,
  CircleDollarSign,
  Clapperboard,
  CreditCard,
  MessageSquare,
  Star,
  Users,
} from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { AdminStats } from "@/services/stats.services"
import { AdminPaymentChart } from "@/components/shared/dashboard/AdminPaymentChart"

const formatDate = (value: string): string => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "Date unavailable"
  return date.toLocaleDateString("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  })
}

const formatAmount = (amount: number | string | null): string => {
  const value = Number(amount)
  return Number.isFinite(value)
    ? new Intl.NumberFormat("en", { maximumFractionDigits: 2 }).format(value)
    : "—"
}

const formatRating = (rating: number | string | null): string => {
  const value = Number(rating)
  return Number.isFinite(value) ? value.toFixed(1) : "—"
}

const getName = (name: string | null): string => name?.trim() || "Unknown user"

function SectionHeading({
  title,
  href,
  linkText,
}: {
  title: string
  href?: string
  linkText?: string
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      {href && linkText ? (
        <Link
          href={href}
          className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          {linkText}
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  )
}

function EmptyState({ children }: { children: string }) {
  return (
    <p className="rounded-xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
      {children}
    </p>
  )
}

function StatCard({
  title,
  value,
  detail,
  icon: Icon,
  accent,
}: {
  title: string
  value: string | number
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
            {value}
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

export function AdminStatsDashboard({ stats }: { stats: AdminStats }) {
  const { summary } = stats
  const cards = [
    {
      title: "Total users",
      value: summary.totalUsers,
      detail: `${summary.activeUsers.toLocaleString()} active`,
      icon: Users,
      accent: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
    },
    {
      title: "Pending reviews",
      value: summary.pendingReviews,
      detail: "Waiting for moderation",
      icon: Star,
      accent: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    },
    {
      title: "Published content",
      value: summary.publishedContent,
      detail: "Movies and series available",
      icon: Clapperboard,
      accent: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
    },
    {
      title: "Payments",
      value: summary.payments.total,
      detail: `${summary.payments.paid} paid · ${summary.payments.unpaid} unpaid`,
      icon: CreditCard,
      accent: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    },
  ]

  return (
    <div className="space-y-8">
      <section
        aria-label="Platform overview"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {cards.map((card) => (
          <StatCard key={card.title} {...card} />
        ))}
      </section>

      <section aria-label="Payment chart">
        <AdminPaymentChart
          paid={summary.payments.paid}
          unpaid={summary.payments.unpaid}
          refunded={summary.payments.refunded}
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <CardHeader>
            <SectionHeading
              title="Pending reviews"
              href="/admin/dashboard/approveReview"
              linkText="Moderate"
            />
          </CardHeader>
          <CardContent>
            {stats.pendingReviews.length ? (
              <ul className="divide-y">
                {stats.pendingReviews.map((review) => (
                  <li
                    key={review.id}
                    className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">
                        {review.media.title}
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {getName(review.user.name)} · {review.rating}/10 stars
                      </p>
                      <p className="mt-2 line-clamp-2 text-sm leading-6">
                        {review.content}
                      </p>
                    </div>
                    <time
                      className="shrink-0 text-xs text-muted-foreground"
                      dateTime={review.createdAt}
                    >
                      {formatDate(review.createdAt)}
                    </time>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState>No reviews are waiting for moderation.</EmptyState>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <SectionHeading title="Payment overview" />
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-muted/60 p-3">
                <p className="text-xs text-muted-foreground">Paid</p>
                <p className="mt-1 text-xl font-semibold tabular-nums">
                  {summary.payments.paid}
                </p>
              </div>
              <div className="rounded-xl bg-muted/60 p-3">
                <p className="text-xs text-muted-foreground">Unpaid</p>
                <p className="mt-1 text-xl font-semibold tabular-nums">
                  {summary.payments.unpaid}
                </p>
              </div>
              <div className="rounded-xl bg-muted/60 p-3">
                <p className="text-xs text-muted-foreground">Refunded</p>
                <p className="mt-1 text-xl font-semibold tabular-nums">
                  {summary.payments.refunded}
                </p>
              </div>
            </div>
            <div>
              <h3 className="mb-3 flex items-center gap-2 text-sm font-medium">
                <CircleDollarSign
                  className="size-4 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
                Paid revenue by currency
              </h3>
              {summary.payments.revenueByCurrency.length ? (
                <ul className="space-y-2">
                  {summary.payments.revenueByCurrency.map((revenue) => (
                    <li
                      key={revenue.currency}
                      className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm"
                    >
                      <span className="text-muted-foreground">
                        {revenue.currency}
                      </span>
                      <span className="font-semibold tabular-nums">
                        {formatAmount(revenue.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState>No paid revenue recorded yet.</EmptyState>
              )}
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <SectionHeading title="Recently published" />
          </CardHeader>
          <CardContent>
            {stats.publishedContent.length ? (
              <ul className="divide-y">
                {stats.publishedContent.map((media) => (
                  <li
                    key={media.id}
                    className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{media.title}</p>
                      <p className="mt-1 text-xs capitalize text-muted-foreground">
                        {media.type.toLowerCase()}
                        {media.releaseYear ? ` · ${media.releaseYear}` : ""}
                        {` · ${media.reviewCount} reviews`}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="inline-flex items-center gap-1 text-sm font-medium">
                        <Star
                          className="size-3.5 fill-amber-400 text-amber-400"
                          aria-hidden="true"
                        />
                        {formatRating(media.averageRating)}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatDate(media.createdAt)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState>No published content found.</EmptyState>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <SectionHeading title="Recent payments" />
          </CardHeader>
          <CardContent>
            {stats.recentPayments.length ? (
              <ul className="divide-y">
                {stats.recentPayments.map((payment) => (
                  <li
                    key={payment.id}
                    className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">
                        {getName(payment.user.name)}
                      </p>
                      <p className="mt-1 truncate text-xs text-muted-foreground">
                        {payment.purpose}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-semibold tabular-nums">
                        {payment.currency} {formatAmount(payment.amount)}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {payment.status.toLowerCase()} ·{" "}
                        {formatDate(payment.createdAt)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState>No payments found.</EmptyState>
            )}
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <SectionHeading title="Recent activity" />
        </CardHeader>
        <CardContent>
          {stats.recentActivity.length ? (
            <ul className="grid gap-3 md:grid-cols-2">
              {stats.recentActivity.map((activity) => {
                const isRegistration = activity.type === "USER_REGISTERED"
                const isReview = activity.type === "REVIEW_SUBMITTED"
                const Icon = isRegistration
                  ? Users
                  : isReview
                    ? Star
                    : MessageSquare
                const actor = getName(activity.user.name)
                const description = isRegistration
                  ? "joined CineTube"
                  : isReview
                    ? `reviewed ${activity.media.title}`
                    : `commented on ${activity.review.media.title}`
                const detail = isReview
                  ? activity.review.content
                  : activity.type === "COMMENT_POSTED"
                    ? activity.comment.content
                    : null
                const activityId =
                  activity.type === "USER_REGISTERED"
                    ? activity.user.id
                    : activity.type === "REVIEW_SUBMITTED"
                      ? activity.review.id
                      : activity.comment.id

                return (
                  <li
                    key={`${activity.type}:${activityId}`}
                    className="flex min-w-0 gap-3 rounded-xl border p-3"
                  >
                    <span className="mt-0.5 h-fit rounded-lg bg-muted p-2 text-muted-foreground">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm">
                        <span className="font-medium">{actor}</span>{" "}
                        <span className="text-muted-foreground">
                          {description}
                        </span>
                      </p>
                      {detail ? (
                        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                          {detail}
                        </p>
                      ) : null}
                      <time
                        className="mt-2 block text-xs text-muted-foreground"
                        dateTime={activity.createdAt}
                      >
                        {formatDate(activity.createdAt)}
                      </time>
                    </div>
                  </li>
                )
              })}
            </ul>
          ) : (
            <EmptyState>No recent activity to show.</EmptyState>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
