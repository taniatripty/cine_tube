import Link from "next/link"
import { ArrowLeft, CircleOff } from "lucide-react"

import { Button } from "@/components/ui/button"

export default function SubscriptionCheckoutCancelledPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <section className="w-full max-w-xl rounded-3xl border bg-card p-8 text-center shadow-sm sm:p-10">
        <CircleOff
          className="mx-auto size-12 text-muted-foreground"
          aria-hidden="true"
        />
        <h1 className="mt-5 text-2xl font-bold tracking-tight">
          Checkout was cancelled
        </h1>
        <p className="mt-2 text-muted-foreground">
          You haven&apos;t been charged. You can return to the plans whenever
          you&apos;re ready.
        </p>
        <Button
          className="mt-6 bg-red-600 text-white hover:bg-red-500"
          nativeButton={false}
          render={<Link href="/plans" />}
        >
          <ArrowLeft aria-hidden="true" />
          Back to plans
        </Button>
      </section>
    </main>
  )
}
