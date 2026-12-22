"use client"

import { useState } from "react"
import Link from "next/link"
import { Bell, CheckCheck, Circle } from "lucide-react"

import {
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "@/services/notification.services"
import type {
  Notification,
  NotificationListData,
} from "@/types/notification.types"

interface NotificationFeedProps {
  initialData: NotificationListData
  compact?: boolean
  onUnreadCountChange?: (count: number) => void
}

const getNotificationAction = (
  notification: Notification,
): { href: string; label: string } | null => {
  switch (notification.type) {
    case "NEW_MEDIA_PUBLISHED":
      return notification.entityType === "MEDIA" && notification.entityId
        ? {
            href: `/media/${encodeURIComponent(notification.entityId)}`,
            label: "View media",
          }
        : null
    case "REVIEW_APPROVED":
    case "REVIEW_REJECTED":
      return { href: "/user/dashboard/review", label: "View your reviews" }
    case "COMMENT_APPROVED":
    case "COMMENT_REJECTED":
      return { href: "/user/dashboard/comment", label: "View your comments" }
    default:
      return null
  }
}

export default function NotificationFeed({
  initialData,
  compact = false,
  onUnreadCountChange,
}: NotificationFeedProps) {
  const [notifications, setNotifications] = useState(
    initialData.notifications,
  )
  const [unreadCount, setUnreadCount] = useState(initialData.unreadCount)
  const [pendingId, setPendingId] = useState<string | null>(null)
  const [isMarkingAll, setIsMarkingAll] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const updateUnreadCount = (count: number) => {
    setUnreadCount(count)
    onUnreadCountChange?.(count)
  }

  const markAsRead = async (notification: Notification) => {
    if (notification.readAt) return

    setPendingId(notification.id)
    setError(null)
    try {
      const result = await markNotificationAsRead(notification.id)
      if (!result.success) {
        setError(result.message)
        return
      }

      setNotifications((current) =>
        current.map((item) =>
          item.id === notification.id
            ? {
                ...item,
                readAt:
                  result.notification?.readAt ?? new Date().toISOString(),
              }
            : item,
        ),
      )
      updateUnreadCount(Math.max(0, unreadCount - 1))
    } catch (actionError) {
      console.error("Failed to mark notification as read:", actionError)
      setError("Could not mark notification as read. Please try again.")
    } finally {
      setPendingId(null)
    }
  }

  const markAllAsRead = async () => {
    setIsMarkingAll(true)
    setError(null)
    try {
      const result = await markAllNotificationsAsRead()
      if (!result.success) {
        setError(result.message)
        return
      }

      const readAt = new Date().toISOString()
      setNotifications((current) =>
        current.map((item) => item.readAt ? item : { ...item, readAt }),
      )
      updateUnreadCount(0)
    } catch (actionError) {
      console.error("Failed to mark notifications as read:", actionError)
      setError("Could not mark notifications as read. Please try again.")
    } finally {
      setIsMarkingAll(false)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-3 border-b pb-3">
        <div>
          {!compact && (
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-red-600">
              Your updates
            </p>
          )}
          <h2 className={compact ? "text-sm font-semibold" : "mt-2 text-2xl font-bold"}>
            Notifications
          </h2>
          {!compact && (
            <p className="mt-1 text-sm text-muted-foreground">
              {unreadCount} unread
            </p>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllAsRead}
            disabled={isMarkingAll}
            className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-red-600 hover:text-red-500 disabled:opacity-50"
          >
            <CheckCheck className="size-3.5" aria-hidden="true" />
            {isMarkingAll ? "Marking..." : "Mark all read"}
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-3 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      {notifications.length === 0 ? (
        <div className="py-10 text-center">
          <Bell
            className="mx-auto size-8 text-muted-foreground"
            aria-hidden="true"
          />
          <p className="mt-3 font-medium">You’re all caught up</p>
          <p className="mt-1 text-sm text-muted-foreground">
            New updates will show up here.
          </p>
        </div>
      ) : (
        <ul className={compact ? "max-h-96 space-y-2 overflow-y-auto py-2" : "divide-y"}>
          {notifications.map((notification) => {
            const action = getNotificationAction(notification)

            return (
              <li
                key={notification.id}
                className={`relative flex gap-3 ${compact ? "rounded-lg p-2.5" : "py-5"} ${
                  notification.readAt ? "" : "bg-red-500/[0.04]"
                }`}
              >
                <Circle
                  className={`mt-1 size-2.5 shrink-0 ${
                    notification.readAt
                      ? "text-transparent"
                      : "fill-red-600 text-red-600"
                  }`}
                  aria-label={notification.readAt ? "Read" : "Unread"}
                />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{notification.title}</p>
                  <p className="mt-1 text-sm leading-5 text-muted-foreground">
                    {notification.message}
                  </p>
                  <time
                    className="mt-2 block text-xs text-muted-foreground"
                    dateTime={notification.createdAt}
                  >
                    {new Intl.DateTimeFormat("en-US", {
                      dateStyle: "medium",
                      timeStyle: "short",
                      timeZone: "UTC",
                    }).format(new Date(notification.createdAt))}
                  </time>
                  {action && (
                    <Link
                      href={action.href}
                      className="mt-2 inline-block text-xs font-medium text-red-600 hover:text-red-500"
                    >
                      {action.label}
                    </Link>
                  )}
                </div>
                {!notification.readAt && (
                  <button
                    type="button"
                    onClick={() => markAsRead(notification)}
                    disabled={pendingId !== null || isMarkingAll}
                    className="shrink-0 self-start text-xs font-medium text-red-600 hover:text-red-500 disabled:opacity-50"
                    aria-label={`Mark "${notification.title}" as read`}
                  >
                    {pendingId === notification.id ? "Saving..." : "Mark read"}
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
