"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Check, Loader2, RotateCcw, X } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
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

function RejectRefundSheet({ request }: { request: RefundRequestRecord }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [isPending, setIsPending] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setErrorMessage(null)
    setIsPending(true)

    try {
      const formData = new FormData(event.currentTarget)
      const result = await rejectRefundRequestAction(
        request.id,
        String(formData.get("adminNote") ?? ""),
      )

      if (!result.success) {
        setErrorMessage(result.message)
        return
      }

      toast.success("Refund request rejected")
      setOpen(false)
      router.refresh()
    } catch (error) {
      console.error("Could not reject refund request:", error)
      setErrorMessage("Could not reject this request. Please try again.")
    } finally {
      setIsPending(false)
    }
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen)
        if (nextOpen) setErrorMessage(null)
      }}
    >
      <SheetTrigger
        render={
          <Button type="button" size="sm" variant="outline">
            <X aria-hidden="true" />
            Reject
          </Button>
        }
      />
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Reject refund request</SheetTitle>
          <SheetDescription>
            Add a note explaining why this refund request is being rejected.
          </SheetDescription>
        </SheetHeader>

        <form className="flex flex-col gap-5 px-4 py-2" onSubmit={handleSubmit}>
          <div className="space-y-1.5">
            <Label htmlFor={`refund-admin-note-${request.id}`}>Admin note</Label>
            <Textarea
              id={`refund-admin-note-${request.id}`}
              name="adminNote"
              minLength={1}
              maxLength={1000}
              required
              disabled={isPending}
              placeholder="Explain the decision to the customer."
              className="min-h-32"
            />
          </div>

          {errorMessage && (
            <p
              className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
              role="alert"
            >
              {errorMessage}
            </p>
          )}

          <Button
            type="submit"
            variant="destructive"
            className="w-full"
            disabled={isPending}
          >
            {isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Rejecting...
              </>
            ) : (
              "Confirm rejection"
            )}
          </Button>
        </form>

        <SheetFooter>
          <SheetClose render={<Button variant="outline" className="w-full" />}>
            Cancel
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

function RefundRequestActions({ request }: { request: RefundRequestRecord }) {
  const router = useRouter()
  const [isPending, setIsPending] = useState(false)

  const approve = async () => {
    setIsPending(true)
    try {
      const result = await approveRefundRequestAction(request.id)
      if (!result.success) {
        toast.error("Could not approve refund", {
          description: result.message,
        })
        return
      }

      toast.success("Refund approved", { description: result.message })
      router.refresh()
    } catch (error) {
      console.error("Could not approve refund request:", error)
      toast.error("Could not approve refund", {
        description: "Please try again.",
      })
    } finally {
      setIsPending(false)
    }
  }

  const confirmApproval = () => {
    toast("Approve and process this refund?", {
      description: `${request.payment.currency} ${request.payment.amount} will be refunded through Stripe.`,
      duration: 10000,
      action: {
        label: "Approve refund",
        onClick: () => void approve(),
      },
      cancel: {
        label: "Cancel",
        onClick: () => {},
      },
    })
  }

  if (request.status !== "PENDING") {
    return <span className="text-xs text-muted-foreground">No action needed</span>
  }

  return (
    <div className="flex flex-wrap justify-end gap-2">
      <Button
        type="button"
        size="sm"
        disabled={isPending}
        onClick={confirmApproval}
      >
        {isPending ? (
          <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
        ) : (
          <Check aria-hidden="true" />
        )}
        Approve
      </Button>
      <RejectRefundSheet request={request} />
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
