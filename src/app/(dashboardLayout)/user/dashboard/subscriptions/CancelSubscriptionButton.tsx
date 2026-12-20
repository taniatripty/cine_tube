"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { cancelSubscriptionAction } from "@/services/subscription.actions"

export default function CancelSubscriptionButton({
  subscriptionId,
}: {
  subscriptionId: string
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const scheduleCancellation = () => {
    if (!window.confirm("Cancel this subscription at the end of its billing period?")) {
      return
    }

    setErrorMessage(null)
    startTransition(async () => {
      const result = await cancelSubscriptionAction(subscriptionId)
      if (!result.success) {
        setErrorMessage(result.message)
        return
      }

      router.refresh()
    })
  }

  return (
    <div>
      <Button
        type="button"
        variant="outline"
        disabled={isPending}
        onClick={scheduleCancellation}
      >
        {isPending ? "Scheduling..." : "Cancel subscription"}
      </Button>
      {errorMessage && (
        <p className="mt-2 text-sm text-destructive" role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  )
}
