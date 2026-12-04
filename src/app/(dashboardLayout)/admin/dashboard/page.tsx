import { Suspense } from "react"
import { Activity, CircleAlert } from "lucide-react"

import { getAdminStats, type AdminStats } from "@/services/stats.services"
import { AdminStatsDashboard } from "@/components/shared/dashboard/AdminStatsDashboard"

async function AdminDashboardContent() {
  let stats: AdminStats

  try {
    const response = await getAdminStats()
    if (!response.success) {
      throw new Error(response.message || "The stats request was unsuccessful.")
    }
    stats = response.data
  } catch (error) {
    console.error("Failed to load admin dashboard statistics:", error)
    return (
      <div
        role="alert"
        className="flex items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-5 text-sm text-destructive"
      >
        <CircleAlert className="size-5 shrink-0" aria-hidden="true" />
        <p>
          Could not load dashboard statistics. Please refresh the page or try
          again later.
        </p>
      </div>
    )
  }

  return <AdminStatsDashboard stats={stats} />
}

export default function AdminDashboard() {
  return (
    <main className="space-y-6 p-4 sm:p-6">
      <header className="space-y-2">
        <p className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
          <Activity className="size-3.5" aria-hidden="true" />
          Admin overview
        </p>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Dashboard
        </h1>
        <p className="text-sm text-muted-foreground">
          Monitor your CineTube community, content, and payments.
        </p>
      </header>

      <Suspense
        fallback={
          <div
            aria-live="polite"
            className="rounded-2xl border bg-card p-6 text-sm text-muted-foreground"
          >
            Loading admin statistics...
          </div>
        }
      >
        <AdminDashboardContent />
      </Suspense>
    </main>
  )
}
