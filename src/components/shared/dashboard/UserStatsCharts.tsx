"use client"

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { UserStats } from "@/services/stats.services"

type UserStatsChartsData = UserStats["charts"]
type StatusChartData = UserStatsChartsData["reviewStatus"]

const ACTIVITY_SERIES = [
  { key: "reviews", name: "Reviews", color: "var(--color-amber-500)" },
  { key: "comments", name: "Comments", color: "var(--color-sky-500)" },
  { key: "payments", name: "Payments", color: "var(--color-emerald-500)" },
  { key: "watchlist", name: "Watchlist", color: "var(--color-violet-500)" },
] as const

const formatMonth = (month: string): string => {
  const date = new Date(`${month}-01T00:00:00.000Z`)
  return Number.isNaN(date.getTime())
    ? month
    : date.toLocaleDateString("en", {
        month: "short",
        year: "2-digit",
        timeZone: "UTC",
      })
}

const formatLabel = (value: string): string =>
  value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ")

function ActivityChart({
  data,
}: {
  data: UserStatsChartsData["monthlyActivity"]
}) {
  const hasActivity = data.some((month) =>
    ACTIVITY_SERIES.some(({ key }) => month[key] > 0),
  )

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Monthly activity</CardTitle>
        <p className="text-sm text-muted-foreground">
          Reviews, comments, payments, and watchlist activity over the last year
        </p>
      </CardHeader>
      <CardContent>
        {!hasActivity ? (
          <p className="flex h-64 items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground">
            No activity to chart yet.
          </p>
        ) : (
          <div
            role="img"
            aria-label="Monthly reviews, comments, payments, and watchlist activity over the last year"
            className="h-64 w-full"
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={data}
                margin={{ top: 8, right: 12, bottom: 4, left: -16 }}
              >
                <CartesianGrid
                  stroke="var(--border)"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
                  tickFormatter={formatMonth}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                />
                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                />
                <Tooltip
                  labelFormatter={(label) => formatMonth(String(label))}
                  contentStyle={{
                    backgroundColor: "var(--popover)",
                    borderColor: "var(--border)",
                    borderRadius: "0.75rem",
                    color: "var(--popover-foreground)",
                  }}
                />
                <Legend />
                {ACTIVITY_SERIES.map(({ key, name, color }) => (
                  <Line
                    key={key}
                    type="monotone"
                    dataKey={key}
                    name={name}
                    stroke={color}
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function StatusChart({
  title,
  data,
  color,
}: {
  title: string
  data: StatusChartData
  color: string
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {!data.some(({ value }) => value > 0) ? (
          <p className="flex h-48 items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground">
            No {title.toLowerCase()} data to chart yet.
          </p>
        ) : (
          <div
            role="img"
            aria-label={`${title} counts`}
            className="h-48 w-full"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                layout="vertical"
                margin={{ top: 4, right: 12, bottom: 4, left: 8 }}
              >
                <CartesianGrid
                  stroke="var(--border)"
                  strokeDasharray="3 3"
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  tickFormatter={formatLabel}
                  tickLine={false}
                  axisLine={false}
                  width={100}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                />
                <Tooltip
                  formatter={(value) => [value, "Count"]}
                  labelFormatter={(label) => formatLabel(String(label))}
                  contentStyle={{
                    backgroundColor: "var(--popover)",
                    borderColor: "var(--border)",
                    borderRadius: "0.75rem",
                    color: "var(--popover-foreground)",
                  }}
                />
                <Bar dataKey="value" fill={color} radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export function UserStatsCharts({ charts }: { charts: UserStatsChartsData }) {
  return (
    <section aria-label="Activity charts" className="space-y-6">
      <ActivityChart data={charts.monthlyActivity} />
      <div className="grid gap-6 sm:grid-cols-2">
        <StatusChart
          title="Review status"
          data={charts.reviewStatus}
          color="var(--color-amber-500)"
        />
        <StatusChart
          title="Payment status"
          data={charts.paymentStatus}
          color="var(--color-emerald-500)"
        />
        <StatusChart
          title="Media access"
          data={charts.mediaAccess}
          color="var(--color-sky-500)"
        />
        <StatusChart
          title="Subscriptions"
          data={charts.subscriptions}
          color="var(--color-violet-500)"
        />
      </div>
    </section>
  )
}
