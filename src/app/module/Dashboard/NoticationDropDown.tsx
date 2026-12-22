"use client"

import { useEffect, useState, useTransition } from "react"
import Link from "next/link"
import { Bell } from "lucide-react"

import { getMyNotifications } from "@/services/notification.services"
import type { NotificationListData } from "@/types/notification.types"
import NotificationFeed from "./NotificationFeed"

export default function NotificationDropdown() {
  const [data, setData] = useState<NotificationListData | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    startTransition(async () => {
      try {
        const response = await getMyNotifications(5)
        if (!response.success) {
          setError(response.message)
          return
        }
        setData(response.data)
      } catch (loadError) {
        console.error("Failed to load notifications:", loadError)
        setError("Notifications could not be loaded.")
      }
    })
  }, [])

  return (
    <div className="relative">
      <button
        type="button"
        className={`relative flex size-9 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
          data?.unreadCount
            ? "bg-red-500/10 text-red-600 hover:bg-red-500/15 hover:text-red-700 dark:bg-red-950/40 dark:text-red-400 dark:hover:bg-red-950/60"
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        }`}
        aria-label={`View notifications${data?.unreadCount ? `, ${data.unreadCount} unread` : ""}`}
        title={
          data?.unreadCount
            ? `${data.unreadCount} unread notification${data.unreadCount === 1 ? "" : "s"}`
            : "View notifications"
        }
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        <Bell className="size-4" aria-hidden="true" />
        {data?.unreadCount ? (
          <span
            aria-hidden="true"
            className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-background bg-red-600 px-1 text-[10px] font-bold leading-none text-white shadow-sm"
          >
            {data.unreadCount > 9 ? "9+" : data.unreadCount}
          </span>
        ) : null}
      </button>

      {isOpen && (
        <div className="absolute right-0 z-50 mt-2 w-[min(22rem,calc(100vw-2rem))] rounded-xl border bg-popover p-3 text-popover-foreground shadow-lg ring-1 ring-foreground/10">
          {isPending && !data ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Loading notifications...
            </p>
          ) : error && !data ? (
            <p role="alert" className="py-6 text-center text-sm text-destructive">
              {error}
            </p>
          ) : data ? (
            <>
              <NotificationFeed
                initialData={data}
                compact
                onUnreadCountChange={(unreadCount) =>
                  setData((current) =>
                    current ? { ...current, unreadCount } : current,
                  )
                }
              />
              <Link
                href="/notification"
                onClick={() => setIsOpen(false)}
                className="mt-2 block border-t pt-3 text-center text-xs font-medium text-red-600 hover:text-red-500"
              >
                View all notifications
              </Link>
            </>
          ) : null}
        </div>
      )}
    </div>
  )
}