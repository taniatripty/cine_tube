"use client"

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

type AdminPaymentChartProps = {
  paid: number
  unpaid: number
  refunded: number
}

const COLORS = {
  paid: "var(--color-emerald-500)",
  unpaid: "var(--color-amber-500)",
  refunded: "var(--color-slate-400)",
}

export function AdminPaymentChart({
  paid,
  unpaid,
  refunded,
}: AdminPaymentChartProps) {
  const data = [
    { status: "Paid", count: paid, fill: COLORS.paid },
    { status: "Unpaid", count: unpaid, fill: COLORS.unpaid },
    { status: "Refunded", count: refunded, fill: COLORS.refunded },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Payment status</CardTitle>
        <p className="text-sm text-muted-foreground">
          Payment counts by current status
        </p>
      </CardHeader>
      <CardContent>
        {data.every(({ count }) => count === 0) ? (
          <p className="flex h-64 items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground">
            No payment activity to chart yet.
          </p>
        ) : (
          <div
            role="img"
            aria-label={`Payment status counts: ${paid} paid, ${unpaid} unpaid, ${refunded} refunded`}
            className="h-64 w-full"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                margin={{ top: 8, right: 12, bottom: 4, left: -16 }}
                accessibilityLayer
              >
                <CartesianGrid
                  stroke="var(--border)"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="status"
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
                  cursor={{ fill: "var(--muted)", opacity: 0.35 }}
                  contentStyle={{
                    backgroundColor: "var(--popover)",
                    borderColor: "var(--border)",
                    borderRadius: "0.75rem",
                    color: "var(--popover-foreground)",
                  }}
                  formatter={(value) => [value, "Payments"]}
                />
                <Bar dataKey="count" name="Payments" radius={[6, 6, 0, 0]}>
                  {data.map((entry) => (
                    <Cell key={entry.status} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
