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
        className="relative flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        aria-label={`View notifications${data?.unreadCount ? `, ${data.unreadCount} unread` : ""}`}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        <Bell className="size-4" aria-hidden="true" />
        {!!data?.unreadCount && (
          <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-red-600" />
        )}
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