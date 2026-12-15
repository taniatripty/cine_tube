import { Suspense } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  CreditCard,
  Film,
  RotateCcw,
  Star,
  Tv,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { getMediaById } from "@/services/media.services"
import {
  getRefundRequests,
  getMyPayments,
  type PaymentMediaAccess,
  type PaymentMedia,
  type PaymentRecord,
  type RefundRequestRecord,
} from "@/services/payment.services"
import RefundRequestButton from "./RefundRequestButton"

const formatRuntime = (runtime: number | null): string | null => {
  if (runtime === null || runtime <= 0) return null

  const hours = Math.floor(runtime / 60)
  const minutes = runtime % 60

  if (hours === 0) return `${minutes}m`
  return minutes === 0 ? `${hours}h` : `${hours}h ${minutes}m`
}

const formatDate = (date: string | null): string | null => {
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

const PAYMENT_STATUS_STYLES: Record<string, string> = {
  PAID: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  REFUNDED:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  PENDING:
    "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  FAILED: "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300",
}

const getUniqueAccesses = (
  accesses: PaymentMediaAccess[],
): PaymentMediaAccess[] => {
  const seen = new Set<string>()
  return accesses.filter((access) => {
    const key = `${access.mediaId}:${access.type}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export default function MyPurchasePage() {
  return (
    <Suspense
      fallback={
        <main className="flex-1 px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <h1 className="text-3xl font-bold tracking-tight">My Purchases</h1>
            <p className="mt-4 text-sm text-muted-foreground">
              Loading your payments...
            </p>
          </div>
        </main>
      }
    >
      <MyPurchaseContent />
    </Suspense>
  )
}

async function MyPurchaseContent() {
  let payments: PaymentRecord[] = []
  let refundRequests: RefundRequestRecord[] = []
  let refundRequestsError: string | null = null
  let errorMessage: string | null = null

  try {
    const response = await getMyPayments<PaymentRecord[]>()
    if (!response.success) {
      errorMessage = response.message
    } else {
      payments = response.data ?? []
      try {
        const refundResponse = await getRefundRequests()
        if (refundResponse.success) {
          refundRequests = refundResponse.data ?? []
        } else {
          refundRequestsError = refundResponse.message
        }
      } catch (error) {
        console.error("Failed to load refund requests:", error)
        refundRequestsError =
          "Your refund request status could not be loaded."
      }
    }
  } catch (error) {
    console.error("Failed to load payments:", error)
    errorMessage = "Please sign in or try again later."
  }

  const refundedMediaIds = payments.flatMap((payment) => {
    if (payment.status !== "REFUNDED" || payment.mediaAccesses?.length) {
      return []
    }

    const mediaId =
      payment.refundRequests?.find((request) => request.mediaId)?.mediaId ??
      refundRequests.find(
        (request) =>
          request.paymentId === payment.id &&
          request.status === "REFUNDED" &&
          request.mediaId,
      )?.mediaId

    return mediaId ? [{ paymentId: payment.id, mediaId }] : []
  })
  const refundedMediaResults = await Promise.all(
    refundedMediaIds.map(async ({ paymentId, mediaId }) => {
      try {
        const response = await getMediaById<PaymentMedia>(mediaId)
        if (response.success) {
          return { paymentId, media: response.data, error: false }
        }

        console.error(
          `Failed to load refunded media ${mediaId}:`,
          response.message,
        )
        return { paymentId, media: null, error: true }
      } catch (error) {
        console.error(`Failed to load refunded media ${mediaId}:`, error)
        return { paymentId, media: null, error: true }
      }
    }),
  )
  const refundedMediaByPaymentId = new Map(
    refundedMediaResults.flatMap((result) =>
      result.media ? [[result.paymentId, result.media] as const] : [],
    ),
  )
  const refundedMediaError = refundedMediaResults.some((result) => result.error)

  const paidMediaIds = [
    ...new Set(
      payments
        .filter((payment) => payment.status === "PAID")
        .flatMap((payment) =>
          getUniqueAccesses(payment.mediaAccesses ?? []).map(
            (access) => access.mediaId,
          ),
        ),
    ),
  ]
  const paidMediaResults = await Promise.all(
    paidMediaIds.map(async (mediaId) => {
      try {
        const response = await getMediaById<PaymentMedia>(mediaId)
        if (response.success) {
          return { mediaId, media: response.data, error: false }
        }

        console.error(
          `Failed to load streaming links for media ${mediaId}:`,
          response.message,
        )
        return { mediaId, media: null, error: true }
      } catch (error) {
        console.error(
          `Failed to load streaming links for media ${mediaId}:`,
          error,
        )
        return { mediaId, media: null, error: true }
      }
    }),
  )
  const paidMediaById = new Map(
    paidMediaResults.flatMap((result) =>
      result.media ? [[result.mediaId, result.media] as const] : [],
    ),
  )
  const streamingLinksError = paidMediaResults.some((result) => result.error)

  if (errorMessage) {
    return (
      <main className="flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl rounded-2xl border bg-card p-8 text-center">
          <h1 className="text-2xl font-bold">Payments could not be loaded</h1>
          <p className="mt-2 text-muted-foreground">{errorMessage}</p>
          <Button
            className="mt-6"
            nativeButton={false}
            render={<Link href="/login" />}
          >
            Sign in
          </Button>
        </div>
      </main>
    )
  }

  return (
    <main className="flex-1 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-red-600">
            Your library
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            My Purchases
          </h1>
          <p className="mt-2 text-muted-foreground">
            View the movies and shows you purchased or rented.
          </p>
        </div>

        {refundRequestsError && (
          <p
            className="mb-5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200"
            role="status"
          >
            {refundRequestsError} You can still submit a request, but an
            existing request may be pending.
          </p>
        )}
        {refundedMediaError && (
          <p
            className="mb-5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200"
            role="status"
          >
            Some refunded title details could not be loaded.
          </p>
        )}
        {streamingLinksError && (
          <p
            className="mb-5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200"
            role="status"
          >
            Streaming links could not be loaded for some paid titles.
          </p>
        )}

        {payments.length === 0 ? (
          <div className="rounded-2xl border bg-card p-8 text-center">
            <Film
              className="mx-auto size-10 text-muted-foreground"
              aria-hidden="true"
            />
            <h2 className="mt-4 text-xl font-semibold">No payments yet</h2>
            <p className="mt-2 text-muted-foreground">
              Your purchases and rentals will appear here.
            </p>
            <Button
              className="mt-6"
              nativeButton={false}
              render={<Link href="/media" />}
            >
              <ArrowLeft aria-hidden="true" />
              Explore titles
            </Button>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {payments.flatMap((payment) => {
              const accesses = getUniqueAccesses(payment.mediaAccesses ?? [])
              const paymentAmount = `${payment.currency} ${payment.amount}`
              const activeRefundRequest = refundRequests.find(
                (request) =>
                  request.paymentId === payment.id &&
                  ["PENDING", "PROCESSING"].includes(request.status),
              )
              if (accesses.length === 0) {
                const isRefunded = payment.status === "REFUNDED"
                const paymentDate = formatDate(
                  payment.paidAt ?? payment.createdAt,
                )
                const refundedMedia = refundedMediaByPaymentId.get(payment.id)
                const refundedPoster =
                  refundedMedia?.poster ?? refundedMedia?.backdrop

                return [
                  <article
                    key={payment.id}
                    className="overflow-hidden rounded-2xl border bg-card shadow-sm"
                  >
                    {isRefunded && refundedMedia && (
                      <Link
                        href={`/media/${encodeURIComponent(refundedMedia.id)}`}
                        className="group block"
                      >
                        <div
                          className="relative aspect-[16/10] bg-slate-900 bg-cover bg-center"
                          style={
                            refundedPoster
                              ? {
                                  backgroundImage: `url("${refundedPoster}")`,
                                }
                              : undefined
                          }
                          role={refundedPoster ? "img" : undefined}
                          aria-label={
                            refundedPoster
                              ? `${refundedMedia.title} poster`
                              : undefined
                          }
                        >
                          {!refundedPoster && (
                            <div className="flex size-full items-center justify-center bg-gradient-to-br from-slate-800 via-slate-900 to-red-950">
                              <Film
                                className="size-12 text-white/40"
                                aria-hidden="true"
                              />
                            </div>
                          )}
                          <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-300/30 bg-slate-950/75 px-3 py-1.5 text-xs font-semibold text-emerald-200 shadow-lg backdrop-blur">
                            <CheckCircle2
                              className="size-3.5"
                              aria-hidden="true"
                            />
                            Refunded
                          </span>
                        </div>
                        <div className="flex flex-wrap items-baseline justify-between gap-2 p-5 pb-0">
                          <h2 className="text-lg font-semibold group-hover:text-red-600">
                            {refundedMedia.title}
                          </h2>
                          {refundedMedia.releaseYear && (
                            <span className="text-sm text-muted-foreground">
                              {refundedMedia.releaseYear}
                            </span>
                          )}
                        </div>
                      </Link>
                    )}
                    <div className="flex items-start justify-between gap-4 border-b bg-muted/20 p-5">
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className={`grid size-11 shrink-0 place-items-center rounded-xl ${
                            isRefunded
                              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                              : "bg-primary/10 text-primary"
                          }`}
                        >
                          {isRefunded ? (
                            <RotateCcw className="size-5" aria-hidden="true" />
                          ) : (
                            <CreditCard className="size-5" aria-hidden="true" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            {isRefunded
                              ? "Refund confirmation"
                              : "Payment record"}
                          </p>
                          <h2 className="mt-1 text-base font-semibold">
                            {isRefunded
                              ? "Refund processed"
                              : "Purchase details"}
                          </h2>
                        </div>
                      </div>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${
                          PAYMENT_STATUS_STYLES[payment.status] ??
                          "border-border bg-muted text-muted-foreground"
                        }`}
                      >
                        {isRefunded && (
                          <CheckCircle2
                            className="size-3.5"
                            aria-hidden="true"
                          />
                        )}
                        {payment.status.replaceAll("_", " ").toLowerCase()}
                      </span>
                    </div>
                    <div className="p-5">
                      <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            {isRefunded ? "Refund amount" : "Payment amount"}
                          </p>
                          <p className="mt-1 text-2xl font-semibold tracking-tight">
                            {paymentAmount}
                          </p>
                        </div>
                        <div className="text-left sm:text-right">
                          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            Payment type
                          </p>
                          <p className="mt-1 text-sm font-medium capitalize">
                            {payment.purpose.replaceAll("_", " ").toLowerCase()}
                          </p>
                        </div>
                      </div>
                      <div className="mt-4 flex items-center gap-2 border-t pt-4 text-sm text-muted-foreground">
                        <Clock3
                          className="size-4 shrink-0"
                          aria-hidden="true"
                        />
                        <span>
                          {isRefunded ? "Payment date" : "Purchased"}:{" "}
                          {paymentDate ?? "Date unavailable"}
                        </span>
                      </div>
                      <p className="mt-4 rounded-xl border bg-muted/30 px-4 py-3 text-sm leading-6 text-muted-foreground">
                        {isRefunded
                          ? "This transaction has been refunded. Check your original payment method for the returned funds."
                          : "Media details are not available for this payment."}
                      </p>
                    </div>
                    {payment.status === "PAID" && (
                      <div className="px-5 pb-5">
                        <RefundRequestButton
                          paymentId={payment.id}
                          paymentStatus={payment.status}
                          activeRequest={activeRefundRequest}
                        />
                      </div>
                    )}
                  </article>,
                ]
              }

              return accesses.map((access) => {
                const { media } = access
                const runtime = formatRuntime(media.runtime)
                const paidDate = formatDate(payment.paidAt ?? payment.createdAt)
                const expiryDate = formatDate(access.expiresAt)
                const poster = media.poster ?? media.backdrop
                const isRefunded = payment.status === "REFUNDED"

                return (
                  <article
                    key={`${payment.id}:${access.mediaId}:${access.type}`}
                    className={`overflow-hidden rounded-2xl border bg-card shadow-sm ${
                      isRefunded ? "border-emerald-500/25" : ""
                    }`}
                  >
                    <Link
                      href={`/media/${encodeURIComponent(media.id)}`}
                      className="group block"
                    >
                      <div
                        className="relative aspect-[16/10] bg-slate-900 bg-cover bg-center"
                        style={
                          poster
                            ? { backgroundImage: `url("${poster}")` }
                            : undefined
                        }
                        role={poster ? "img" : undefined}
                        aria-label={poster ? `${media.title} poster` : undefined}
                      >
                        {!poster && (
                          <div className="flex size-full items-center justify-center bg-gradient-to-br from-slate-800 via-slate-900 to-red-950">
                            <Film
                              className="size-12 text-white/40"
                              aria-hidden="true"
                            />
                          </div>
                        )}
                        {isRefunded && (
                          <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-300/30 bg-slate-950/75 px-3 py-1.5 text-xs font-semibold text-emerald-200 shadow-lg backdrop-blur">
                            <CheckCircle2
                              className="size-3.5"
                              aria-hidden="true"
                            />
                            Refunded
                          </span>
                        )}
                      </div>
                      <div className="p-5">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h2 className="text-lg font-semibold group-hover:text-red-600">
                            {media.title}
                          </h2>
                          {media.releaseYear && (
                            <span className="text-sm text-muted-foreground">
                              {media.releaseYear}
                            </span>
                          )}
                        </div>
                        <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">
                          {media.synopsis}
                        </p>
                        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                          <span className="rounded-full bg-muted px-2.5 py-1 font-medium text-muted-foreground">
                            {media.type.replaceAll("_", " ")}
                          </span>
                          {runtime && (
                            <span className="inline-flex items-center gap-1 text-muted-foreground">
                              <Clock3 className="size-3.5" aria-hidden="true" />
                              {runtime}
                            </span>
                          )}
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2 text-xs">
                          <span className="rounded-full bg-muted px-2.5 py-1 font-medium text-muted-foreground">
                            {access.type.replaceAll("_", " ")}
                          </span>
                          <span className="rounded-full bg-muted px-2.5 py-1 font-medium text-muted-foreground">
                            {payment.status}
                          </span>
                        </div>
                        <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                          {payment.amount && (
                            <p>
                              {isRefunded ? "Refunded" : "Paid"} {paymentAmount}
                            </p>
                          )}
                          {paidDate && (
                            <p>
                              {isRefunded ? "Original payment" : "Paid on"}{" "}
                              {paidDate}
                            </p>
                          )}
                          {expiryDate && <p>Access until {expiryDate}</p>}
                        </div>
                      </div>
                    </Link>
                    <div className="flex flex-wrap gap-2 px-5 pb-5">
                      {payment.status === "PAID" &&
                        (
                          paidMediaById.get(media.id)?.mediaAvailabilities ??
                          []
                        ).map(
                          (availability) => (
                            <a
                              key={availability.id}
                              href={availability.streamingUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-md transition hover:bg-red-500"
                            >
                              <Tv aria-hidden="true" />
                              Watch on {availability.Platform.name}
                            </a>
                          ),
                        )}
                      <Button
                        variant="outline"
                        nativeButton={false}
                        render={
                          <Link
                            href={`/review?mediaId=${encodeURIComponent(media.id)}`}
                          />
                        }
                      >
                        <Star aria-hidden="true" />
                        Review
                      </Button>
                      <RefundRequestButton
                        paymentId={payment.id}
                        paymentStatus={payment.status}
                        activeRequest={activeRefundRequest}
                      />
                    </div>
                  </article>
                )
              })
            })}
          </div>
        )}
      </div>
    </main>
  )
}