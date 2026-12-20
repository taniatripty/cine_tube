"use client"

import { useState, useTransition } from "react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { createSubscriptionCheckoutAction } from "@/services/subscription.actions"

type SubscriptionPlanButtonProps = {
  stripePriceId?: string
}

export default function SubscriptionPlanButton({
  stripePriceId,
}: SubscriptionPlanButtonProps) {
  const [isPending, startTransition] = useTransition()
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [requiresAuth, setRequiresAuth] = useState(false)

  const startCheckout = () => {
    if (!stripePriceId) return

    setErrorMessage(null)
    setRequiresAuth(false)

    startTransition(async () => {
      const result =
        await createSubscriptionCheckoutAction(stripePriceId)

      if (!result.success || !result.checkoutUrl) {
        setErrorMessage(result.message)
        setRequiresAuth(Boolean(result.requiresAuth))
        return
      }

      window.location.assign(result.checkoutUrl)
    })
  }

  return (
    <div className="mt-6">
      <Button
        type="button"
        className="w-full bg-red-600 text-white hover:bg-red-500"
        disabled={isPending || !stripePriceId}
        onClick={startCheckout}
      >
        {isPending
          ? "Opening checkout..."
          : stripePriceId
            ? "Subscribe"
            : "Plan unavailable"}
      </Button>
      {!stripePriceId && (
        <p className="mt-2 text-xs text-slate-400">
          This plan has not been configured yet.
        </p>
      )}
      {errorMessage && (
        <p className="mt-2 text-sm text-red-200" role="alert">
          {errorMessage}
          {requiresAuth && (
            <>
              {" "}
              <Link className="underline underline-offset-2" href="/login">
                Sign in
              </Link>
            </>
          )}
        </p>
      )}
    </div>
  )
}
