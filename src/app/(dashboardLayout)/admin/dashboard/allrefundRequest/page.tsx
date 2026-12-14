import { Suspense } from "react"
import { AlertCircle, RotateCcw } from "lucide-react"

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

  return <RefundRequestsTable requests={requests} />
}

export default function AllRefundRequestsPage() {
  return (
    <div className="space-y-6 p-4 sm:p-6">
      <header className="space-y-1">
        <div className="inline-flex items-center gap-2 rounded-full border border-red-600/20 bg-red-600/10 px-3 py-1 text-xs font-medium text-red-600">
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Payments
        </div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Refund requests
        </h1>
        <p className="text-sm text-muted-foreground">
          Review customer requests and approve or reject pending refunds.
        </p>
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