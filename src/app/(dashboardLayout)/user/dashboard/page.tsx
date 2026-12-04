import { Suspense } from "react"
import { AlertCircle, LayoutDashboard } from "lucide-react"

import { UserStatsDashboard } from "@/components/shared/dashboard/UserStatsDashboard"
import { getMyStats, type UserStats } from "@/services/stats.services"

async function UserDashboardContent() {
  let stats: UserStats

  try {
    const response = await getMyStats()
    if (!response.success) {
      throw new Error(response.message || "The stats request was unsuccessful.")
    }
    stats = response.data
  } catch (error) {
    console.error("Failed to load user dashboard statistics:", error)
    return (
      <div
        role="alert"
        className="flex items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-5 text-sm text-destructive"
      >
        <AlertCircle className="size-5 shrink-0" aria-hidden="true" />
        <p>
          Could not load your dashboard statistics. Please refresh the page or
          try again later.
        </p>
      </div>
    )
  }

  return <UserStatsDashboard stats={stats} />
}

export default function UserDashboard() {
  return (
    <main className="space-y-6 p-4 sm:p-6">
      <header className="space-y-2">
        <p className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
          <LayoutDashboard className="size-3.5" aria-hidden="true" />
          Your overview
        </p>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Your Dashboard
        </h1>
        <p className="text-sm text-muted-foreground">
          Keep track of your CineTube activity, watchlist, and purchases.
        </p>
      </header>

      <Suspense
        fallback={
          <div
            aria-live="polite"
            className="rounded-2xl border bg-card p-6 text-sm text-muted-foreground"
          >
            Loading your statistics...
          </div>
        }
      >
        <UserDashboardContent />
      </Suspense>
    </main>
  )
}
