"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Loader2,
  RotateCcw,
  ShieldCheck,
  X,
} from "lucide-react"
import { toast } from "sonner"
import { Dialog } from "@base-ui/react/dialog"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import type { RefundRequestRecord } from "@/services/payment.services"
import {
  approveRefundRequestAction,
  rejectRefundRequestAction,
} from "@/services/payment.actions"

const STATUS_STYLES: Record<string, string> = {
  PENDING:
    "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  PROCESSING:
    "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300",
  REFUNDED:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  REJECTED:
    "border-slate-500/30 bg-slate-500/10 text-slate-700 dark:text-slate-300",
  FAILED:
    "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300",
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${STATUS_STYLES[status] ?? "border-border bg-muted text-muted-foreground"}`}
    >
      {status.toLowerCase().replaceAll("_", " ")}
    </span>
  )
}

function formatDate(value: string): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? "Unknown date"
    : date.toLocaleString("en", {
        dateStyle: "medium",
        timeStyle: "short",
      })
}

function RejectRefundDialog({ request }: { request: RefundRequestRecord }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [isPending, setIsPending] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsPending(true)
    const loadingId = toast.loading("Rejecting refund request...")

    try {
      const formData = new FormData(event.currentTarget)
      const result = await rejectRefundRequestAction(
        request.id,
        String(formData.get("adminNote") ?? ""),
      )

      if (!result.success) {
        toast.dismiss(loadingId)
        toast.error("Could not reject refund request", {
          description: result.message,
        })
        return
      }

      toast.dismiss(loadingId)
      toast.success("Refund request rejected")
      setOpen(false)
      router.refresh()
    } catch (error) {
      console.error("Could not reject refund request:", error)
      toast.dismiss(loadingId)
      toast.error("Could not reject refund request", {
        description: "Please try again.",
      })
    } finally {
      setIsPending(false)
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        render={
          <Button type="button" size="sm" variant="outline">
            <X aria-hidden="true" />
            Reject
          </Button>
        }
      />
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 flex max-h-[90vh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col overflow-y-auto rounded-3xl border bg-card text-card-foreground shadow-2xl outline-none transition-all data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
          <div className="border-b border-destructive/15 bg-gradient-to-br from-destructive/10 via-background to-background p-6 sm:p-7">
            <div className="flex items-start gap-4">
              <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-destructive/10 text-destructive">
                <AlertTriangle className="size-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <Dialog.Title className="text-xl font-semibold tracking-tight">
                  Reject refund request?
                </Dialog.Title>
                <Dialog.Description className="text-sm leading-6 text-muted-foreground">
                  This will mark the request as rejected. Add a clear note for
                  the customer before confirming.
                </Dialog.Description>
              </div>
              <Dialog.Close
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Close rejection dialog"
                    disabled={isPending}
                  />
                }
              >
                <X aria-hidden="true" />
              </Dialog.Close>
            </div>
          </div>

          <form
            className="flex flex-col gap-5 p-6 sm:p-7"
            onSubmit={handleSubmit}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-muted/30 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">
                  {request.user.name}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {request.user.email}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Refund amount</p>
                <p className="font-semibold">
                  {request.payment.currency} {request.payment.amount}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-border/70 bg-muted/20 p-3.5">
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Customer&apos;s reason
              </p>
              <p className="whitespace-pre-line text-sm leading-6">
                {request.reason}
              </p>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor={`refund-admin-note-${request.id}`}
                className="text-sm font-semibold"
              >
                Note to customer
              </Label>
              <Textarea
                id={`refund-admin-note-${request.id}`}
                name="adminNote"
                minLength={1}
                maxLength={1000}
                required
                disabled={isPending}
                placeholder="Explain why this request is being rejected."
                className="min-h-28 resize-y rounded-xl bg-background"
              />
            </div>

            <div className="flex flex-col-reverse justify-end gap-2 border-t pt-4 sm:flex-row">
              <Dialog.Close
                render={
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isPending}
                  />
                }
              >
                Keep request open
              </Dialog.Close>
              <Button
                type="submit"
                variant="destructive"
                disabled={isPending}
              >
                {isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    Rejecting...
                  </>
                ) : (
                  <>
                    <X aria-hidden="true" />
                    Confirm rejection
                  </>
                )}
              </Button>
            </div>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function RefundRequestActions({ request }: { request: RefundRequestRecord }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [isPending, setIsPending] = useState(false)

  const approve = async () => {
    setIsPending(true)
    const loadingId = toast.loading("Processing refund...")
    try {
      const result = await approveRefundRequestAction(request.id)
      toast.dismiss(loadingId)
      if (!result.success) {
        toast.error("Could not approve refund", {
          description: result.message,
        })
        return
      }

      toast.success("Refund approved", { description: result.message })
      setOpen(false)
      router.refresh()
    } catch (error) {
      console.error("Could not approve refund request:", error)
      toast.dismiss(loadingId)
      toast.error("Could not approve refund", {
        description: "Please try again.",
      })
    } finally {
      setIsPending(false)
    }
  }

  if (request.status !== "PENDING") {
    return <span className="text-xs text-muted-foreground">No action needed</span>
  }

  return (
    <div className="flex flex-wrap justify-end gap-2">
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger
          render={
            <Button type="button" size="sm" disabled={isPending}>
              <Check aria-hidden="true" />
              Approve
            </Button>
          }
        />
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0" />
          <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 flex max-h-[90vh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col overflow-y-auto rounded-3xl border bg-card text-card-foreground shadow-2xl outline-none transition-all data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
            <div className="border-b border-emerald-500/15 bg-gradient-to-br from-emerald-500/10 via-background to-background p-6 sm:p-7">
              <div className="flex items-start gap-4">
                <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="size-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <Dialog.Title className="text-xl font-semibold tracking-tight">
                    Approve refund?
                  </Dialog.Title>
                  <Dialog.Description className="text-sm leading-6 text-muted-foreground">
                    Confirm the details before sending this refund to the
                    customer&apos;s original payment method.
                  </Dialog.Description>
                </div>
                <Dialog.Close
                  render={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Close approval dialog"
                      disabled={isPending}
                    />
                  }
                >
                  <X aria-hidden="true" />
                </Dialog.Close>
              </div>
            </div>

            <div className="flex flex-col gap-5 p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-muted/30 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    {request.user.name}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {request.user.email}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Refund amount</p>
                  <p className="text-lg font-bold tracking-tight">
                    {request.payment.currency} {request.payment.amount}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-border/70 bg-muted/20 p-3.5">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Customer&apos;s reason
                </p>
                <p className="whitespace-pre-line text-sm leading-6">
                  {request.reason}
                </p>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3.5">
                <ShieldCheck
                  className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <p className="text-xs leading-5 text-muted-foreground">
                  Approval starts refund processing through Stripe. This
                  action cannot be undone.
                </p>
              </div>

              <div className="flex flex-col-reverse justify-end gap-2 border-t pt-4 sm:flex-row">
                <Dialog.Close
                  render={
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isPending}
                    />
                  }
                >
                  Cancel
                </Dialog.Close>
                <Button
                  type="button"
                  disabled={isPending}
                  onClick={() => void approve()}
                  className="bg-emerald-600 text-white hover:bg-emerald-500"
                >
                  {isPending ? (
                    <>
                      <Loader2
                        className="size-4 animate-spin"
                        aria-hidden="true"
                      />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Check aria-hidden="true" />
                      Confirm approval
                    </>
                  )}
                </Button>
              </div>
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
      <RejectRefundDialog request={request} />
    </div>
  )
}

export function RefundRequestsTable({
  requests,
}: {
  requests: RefundRequestRecord[]
}) {
  if (requests.length === 0) {
    return (
      <div className="rounded-2xl border bg-card p-10 text-center">
        <RotateCcw
          className="mx-auto size-9 text-muted-foreground"
          aria-hidden="true"
        />
        <p className="mt-3 font-medium">No refund requests yet</p>
        <p className="mt-1 text-sm text-muted-foreground">
          New customer requests will appear here.
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-2xl border bg-card shadow-xs">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Customer</TableHead>
            <TableHead>Payment</TableHead>
            <TableHead>Reason</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Requested</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {requests.map((request) => (
            <TableRow key={request.id}>
              <TableCell className="min-w-40">
                <p className="font-medium">{request.user.name}</p>
                <p className="text-xs text-muted-foreground">
                  {request.user.email}
                </p>
              </TableCell>
              <TableCell className="min-w-36">
                <p className="font-medium">
                  {request.payment.currency} {request.payment.amount}
                </p>
                <p className="text-xs text-muted-foreground">
                  {request.payment.purpose.replaceAll("_", " ").toLowerCase()} ·{" "}
                  {request.payment.status.toLowerCase()}
                </p>
              </TableCell>
              <TableCell className="min-w-56 max-w-sm whitespace-normal">
                <p className="whitespace-pre-line text-sm">{request.reason}</p>
                {request.adminNote && (
                  <p className="mt-2 border-l-2 pl-2 text-xs text-muted-foreground">
                    Admin note: {request.adminNote}
                  </p>
                )}
              </TableCell>
              <TableCell>
                <StatusBadge status={request.status} />
              </TableCell>
              <TableCell className="min-w-36 text-xs text-muted-foreground">
                {formatDate(request.createdAt)}
              </TableCell>
              <TableCell className="min-w-44 text-right">
                <RefundRequestActions request={request} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
