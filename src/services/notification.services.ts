"use server"

import axios from "axios"

import { httpClient } from "@/lib/axios/httpClient"
import type { ApiErrorResponse, ApiResponse } from "@/types/api.types"
import type {
  Notification,
  NotificationActionResult,
  NotificationListData,
} from "@/types/notification.types"

export async function getMyNotifications(
  limit = 50,
): Promise<ApiResponse<NotificationListData>> {
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new Error("Notification limit must be between 1 and 100.")
  }

  return httpClient.get<NotificationListData>("/notifications", {
    params: { limit },
  })
}

export async function markNotificationAsRead(
  notificationId: string,
): Promise<NotificationActionResult> {
  if (typeof notificationId !== "string") {
    return { success: false, message: "Notification ID is required." }
  }

  const id = notificationId.trim()
  if (!id) {
    return { success: false, message: "Notification ID is required." }
  }

  try {
    const response = await httpClient.patch<Notification>(
      `/notifications/${encodeURIComponent(id)}/read`,
      {},
    )
    return {
      success: response.success,
      message: response.message,
      notification: response.data,
    }
  } catch (error) {
    if (axios.isAxiosError<ApiErrorResponse>(error)) {
      return {
        success: false,
        message:
          error.response?.data?.message ??
          `Could not mark notification as read: ${error.message}`,
      }
    }

    console.error("Failed to mark notification as read:", error)
    return {
      success: false,
      message: "Could not mark notification as read. Please try again.",
    }
  }
}

export async function markAllNotificationsAsRead(): Promise<NotificationActionResult> {
  try {
    const response = await httpClient.patch<{ updatedCount: number }>(
      "/notifications/read-all",
      {},
    )
    return {
      success: response.success,
      message: response.message,
      updatedCount: response.data?.updatedCount,
    }
  } catch (error) {
    if (axios.isAxiosError<ApiErrorResponse>(error)) {
      return {
        success: false,
        message:
          error.response?.data?.message ??
          `Could not mark notifications as read: ${error.message}`,
      }
    }

    console.error("Failed to mark notifications as read:", error)
    return {
      success: false,
      message: "Could not mark notifications as read. Please try again.",
    }
  }
}