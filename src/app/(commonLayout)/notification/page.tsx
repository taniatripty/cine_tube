import { Suspense } from "react"
import Link from "next/link"
import { AlertCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import NotificationFeed from "@/app/module/Dashboard/NotificationFeed"
import { getMyNotifications } from "@/services/notification.services"
import type { NotificationListData } from "@/types/notification.types"

export default function NotificationPage() {
  return (
    <Suspense
      fallback={
        <main className="flex-1 px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
            <h1 className="text-2xl font-bold">Notifications</h1>
            <p className="mt-3 text-sm text-muted-foreground">
              Loading your notifications...
            </p>
          </div>
        </main>
      }
    >
      <NotificationContent />
    </Suspense>
  )
}

async function NotificationContent() {
  let data: NotificationListData
  let errorMessage: string | null = null

  try {
    const response = await getMyNotifications(100)
    if (!response.success) {
      errorMessage = response.message
      data = { notifications: [], unreadCount: 0 }
    } else {
      data = response.data
    }
  } catch (error) {
    console.error("Failed to load notifications:", error)
    errorMessage = "Please sign in or try again later."
    data = { notifications: [], unreadCount: 0 }
  }

  return (
    <main className="flex-1 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
        {errorMessage ? (
          <div className="py-8 text-center">
            <AlertCircle
              className="mx-auto size-10 text-destructive"
              aria-hidden="true"
            />
            <h1 className="mt-4 text-2xl font-bold">
              Notifications could not be loaded
            </h1>
            <p className="mt-2 text-muted-foreground">{errorMessage}</p>
            <Button
              className="mt-6"
              nativeButton={false}
              render={<Link href="/login" />}
            >
              Sign in
            </Button>
          </div>
        ) : (
          <NotificationFeed initialData={data} />
        )}
      </div>
    </main>
  )
}