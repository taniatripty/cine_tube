import { Suspense } from "react"
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  RotateCcw,
  WalletCards,
} from "lucide-react"

import { getRefundRequests } from "@/services/payment.services"
import type { RefundRequestRecord } from "@/services/payment.services"
import { RefundRequestsTable } from "./RefundRequestsTable"

async function RefundRequestsContent() {
  let requests: RefundRequestRecord[] = []
  let errorMessage: string | null = null

  try {
    const response = await getRefundRequests()
    if (!response.success) {
      errorMessage = response.message
    } else {
      requests = response.data ?? []
    }
  } catch (error) {
    console.error("Failed to load refund requests:", error)
    errorMessage = "Could not load refund requests. Please try again later."
  }

  if (errorMessage) {
    return (
      <div
        className="flex items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-5 text-sm text-destructive"
        role="alert"
      >
        <AlertCircle className="size-5 shrink-0" aria-hidden="true" />
        <p>{errorMessage}</p>
      </div>
    )
  }

  const pendingCount = requests.filter(
    (request) => request.status === "PENDING",
  ).length
  const processingCount = requests.filter(
    (request) => request.status === "PROCESSING",
  ).length
  const reviewedCount = requests.length - pendingCount - processingCount

  return (
    <div className="space-y-5">
      <section className="grid gap-3 sm:grid-cols-3">
        <div className="flex items-center gap-4 rounded-2xl border bg-card p-4 shadow-sm">
          <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <WalletCards className="size-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Awaiting review</p>
            <p className="text-2xl font-semibold tracking-tight">
              {pendingCount}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-2xl border bg-card p-4 shadow-sm">
          <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
            <Clock3 className="size-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Processing</p>
            <p className="text-2xl font-semibold tracking-tight">
              {processingCount}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-2xl border bg-card p-4 shadow-sm">
          <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="size-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Reviewed</p>
            <p className="text-2xl font-semibold tracking-tight">
              {reviewedCount}
            </p>
          </div>
        </div>
      </section>
      <RefundRequestsTable requests={requests} />
    </div>
  )
}

export default function AllRefundRequestsPage() {
  return (
    <div className="space-y-6 p-4 sm:p-6">
      <header className="relative overflow-hidden rounded-3xl border bg-gradient-to-br from-red-600/10 via-card to-card p-6 shadow-sm sm:p-8">
        <div className="absolute -right-10 -top-14 size-48 rounded-full bg-red-600/5 blur-2xl" />
        <div className="relative flex items-start gap-4">
          <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-red-600 text-white shadow-lg shadow-red-600/20">
            <RotateCcw className="size-5" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-red-600/20 bg-red-600/10 px-3 py-1 text-xs font-semibold text-red-600">
              Payments · Admin
            </div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Refund requests
            </h1>
            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
              Review customer requests, document your decision, and process
              eligible refunds.
            </p>
          </div>
        </div>
      </header>

      <Suspense
        fallback={
          <div className="rounded-2xl border bg-card p-6 text-sm text-muted-foreground">
            Loading refund requests...
          </div>
        }
      >
        <RefundRequestsContent />
      </Suspense>
    </div>
  )
}