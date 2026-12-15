"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Check, Loader2, RotateCcw, ShieldCheck, X } from "lucide-react"
import { toast } from "sonner"
import { Dialog } from "@base-ui/react/dialog"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { RefundRequestRecord } from "@/services/payment.services"
import { createRefundRequestAction } from "@/services/payment.actions"

type RefundRequestButtonProps = {
  paymentId: string
  paymentStatus: string
  activeRequest?: RefundRequestRecord
}

export default function RefundRequestButton({
  paymentId,
  paymentStatus,
  activeRequest,
}: RefundRequestButtonProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [isPending, setIsPending] = useState(false)

  if (paymentStatus !== "PAID") {
    return null
  }

  if (activeRequest) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold capitalize ${
          activeRequest.status === "PROCESSING"
            ? "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300"
            : "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
        }`}
      >
        <RotateCcw className="size-3.5" aria-hidden="true" />
        Refund request · {activeRequest.status.toLowerCase()}
      </span>
    )
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    setIsPending(true)
    const loadingId = toast.loading("Submitting refund request...")

    try {
      const formData = new FormData(form)
      const result = await createRefundRequestAction(
        paymentId,
        String(formData.get("reason") ?? ""),
      )

      if (!result.success) {
        toast.dismiss(loadingId)
        toast.error("Could not submit refund request", {
          description: result.message,
        })
        return
      }

      toast.dismiss(loadingId)
      toast.success("Refund request submitted")
      form.reset()
      setOpen(false)
      router.refresh()
    } catch (error) {
      console.error("Could not submit refund request:", error)
      toast.dismiss(loadingId)
      toast.error("Could not submit refund request", {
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
          <Button variant="outline" type="button" size="sm">
            <RotateCcw aria-hidden="true" />
            Request refund
          </Button>
        }
      />
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 flex max-h-[90vh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col overflow-y-auto rounded-3xl border bg-card text-card-foreground shadow-2xl outline-none transition-all data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
          <div className="border-b bg-gradient-to-br from-red-500/10 via-background to-background p-6 sm:p-7">
            <div className="flex items-start gap-4">
              <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-red-600 text-white shadow-lg shadow-red-600/20">
                <RotateCcw className="size-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <Dialog.Title className="text-xl font-semibold tracking-tight">
                  Request a refund
                </Dialog.Title>
                <Dialog.Description className="text-sm leading-6 text-muted-foreground">
                  Submit a reason for review. We&apos;ll notify you when the
                  request has been reviewed.
                </Dialog.Description>
              </div>
              <Dialog.Close
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Close refund request"
                    disabled={isPending}
                  />
                }
              >
                <X aria-hidden="true" />
              </Dialog.Close>
            </div>
          </div>

          <form
            className="flex flex-col gap-6 p-6 sm:p-7"
            onSubmit={handleSubmit}
          >
            <div className="flex items-center justify-between gap-4 rounded-2xl border bg-muted/30 px-4 py-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Payment status
                </p>
                <p className="mt-1 text-sm font-semibold">Paid</p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <Check className="size-3.5" aria-hidden="true" />
                Payment paid
              </span>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor={`refund-reason-${paymentId}`}
                className="text-sm font-semibold"
              >
                Why are you requesting a refund?
              </Label>
              <Textarea
                id={`refund-reason-${paymentId}`}
                name="reason"
                minLength={5}
                maxLength={1000}
                required
                disabled={isPending}
                placeholder="Share a few details to help us review your request."
                className="min-h-36 resize-y rounded-xl bg-background"
              />
              <p className="text-xs text-muted-foreground">
                Enter between 5 and 1000 characters.
              </p>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-blue-500/20 bg-blue-500/5 p-3.5">
              <ShieldCheck
                className="mt-0.5 size-4 shrink-0 text-blue-600 dark:text-blue-400"
                aria-hidden="true"
              />
              <p className="text-xs leading-5 text-muted-foreground">
                Your request is reviewed by our team. Submitting it does not
                automatically issue a refund.
              </p>
            </div>

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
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
                type="submit"
                className="bg-red-600 text-white hover:bg-red-500"
                disabled={isPending}
              >
                {isPending ? (
                  <>
                    <Loader2
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                    Submitting...
                  </>
                ) : (
                  <>
                    <RotateCcw aria-hidden="true" />
                    Submit request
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
