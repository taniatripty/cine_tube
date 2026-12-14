"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Loader2, RotateCcw } from "lucide-react"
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
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  if (paymentStatus !== "PAID") {
    return null
  }

  if (activeRequest) {
    return (
      <span className="inline-flex items-center rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-700 dark:text-amber-300">
        Refund {activeRequest.status.toLowerCase()}
      </span>
    )
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setErrorMessage(null)
    setIsPending(true)

    try {
      const formData = new FormData(event.currentTarget)
      const result = await createRefundRequestAction(
        paymentId,
        String(formData.get("reason") ?? ""),
      )

      if (!result.success) {
        setErrorMessage(result.message)
        return
      }

      toast.success("Refund request submitted")
      setOpen(false)
      router.refresh()
    } catch (error) {
      console.error("Could not submit refund request:", error)
      setErrorMessage("Could not submit your request. Please try again.")
    } finally {
      setIsPending(false)
    }
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button variant="outline" type="button" size="sm">
            <RotateCcw aria-hidden="true" />
            Request refund
          </Button>
        }
      />
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Request a refund</SheetTitle>
          <SheetDescription>
            Tell us why you are requesting a refund. Your request will be
            reviewed by an administrator.
          </SheetDescription>
        </SheetHeader>

        <form className="flex flex-col gap-5 px-4 py-2" onSubmit={handleSubmit}>
          <div className="space-y-1.5">
            <Label htmlFor={`refund-reason-${paymentId}`}>Reason</Label>
            <Textarea
              id={`refund-reason-${paymentId}`}
              name="reason"
              minLength={5}
              maxLength={1000}
              required
              disabled={isPending}
              placeholder="Explain why you would like a refund."
              className="min-h-32"
            />
            <p className="text-xs text-muted-foreground">
              Please enter between 5 and 1000 characters.
            </p>
          </div>

          {errorMessage && (
            <p
              className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
              role="alert"
            >
              {errorMessage}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Submitting...
              </>
            ) : (
              "Submit request"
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
