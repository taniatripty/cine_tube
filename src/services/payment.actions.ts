"use server"

import axios from "axios"

import { httpClient } from "@/lib/axios/httpClient"
import type { ApiErrorResponse } from "@/types/api.types"
import type { RefundRequestRecord } from "@/services/payment.services"

export type MediaCheckoutAccessType =
  | "PURCHASE"
  | "RENT_MONTH"
  | "RENT_YEAR"

export type MediaCheckoutActionResult = {
  success: boolean
  message: string
  url?: string
}

export type RefundRequestActionResult = Pick<
  ApiErrorResponse,
  "success" | "message"
>

const getApiErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    return error.response?.data?.message ?? `${fallback}: ${error.message}`
  }

  console.error(fallback, error)
  return `${fallback}. Please try again.`
}

const getStripeCheckoutUrl = (data: unknown): string | undefined => {
  if (typeof data === "string") {
    return data.trim() || undefined
  }

  if (typeof data === "object" && data !== null) {
    const url = "url" in data ? data.url : undefined
    const checkoutUrl = "checkoutUrl" in data ? data.checkoutUrl : undefined

    for (const candidate of [url, checkoutUrl]) {
      if (typeof candidate === "string" && candidate.trim()) {
        return candidate.trim()
      }
    }
  }

  return undefined
}

export async function createMediaCheckout(
  mediaId: string,
  accessType: MediaCheckoutAccessType,
): Promise<MediaCheckoutActionResult> {
  const normalizedMediaId = mediaId.trim()
  if (!normalizedMediaId) {
    return { success: false, message: "A media ID is required." }
  }

  try {
    const response = await httpClient.post<unknown>(
      "/payments/media/checkout",
      { mediaId: normalizedMediaId, accessType },
    )

    if (!response.success) {
      return { success: false, message: response.message }
    }

    const url = getStripeCheckoutUrl(response.data)
    if (!url) {
      const dataKeys =
        typeof response.data === "object" && response.data !== null
          ? Object.keys(response.data)
          : []
      console.error("Media checkout response did not include a Stripe URL.", {
        dataType: typeof response.data,
        dataKeys,
      })
      return {
        success: false,
        message: "Could not open Stripe Checkout. Please try again.",
      }
    }

    return {
      success: true,
      message: response.message,
      url,
    }
  } catch (error) {
    if (axios.isAxiosError<ApiErrorResponse>(error)) {
      return {
        success: false,
        message:
          error.response?.data?.message ??
          `Could not create checkout: ${error.message}`,
      }
    }

    console.error("Failed to create media checkout:", error)
    return {
      success: false,
      message: "Could not create checkout. Please try again.",
    }
  }
}

export async function createRefundRequestAction(
  paymentId: string,
  reason: string,
): Promise<RefundRequestActionResult> {
  if (typeof paymentId !== "string" || typeof reason !== "string") {
    return {
      success: false,
      message: "A valid payment ID and reason are required.",
    }
  }

  const normalizedPaymentId = paymentId.trim()
  const normalizedReason = reason.trim()
  if (!normalizedPaymentId) {
    return { success: false, message: "A payment ID is required." }
  }
  if (normalizedReason.length < 5 || normalizedReason.length > 1000) {
    return {
      success: false,
      message: "Your reason must be between 5 and 1000 characters.",
    }
  }

  try {
    const response = await httpClient.post<RefundRequestRecord>(
      "/payments/refund-requests",
      { paymentId: normalizedPaymentId, reason: normalizedReason },
    )
    return { success: response.success, message: response.message }
  } catch (error) {
    return {
      success: false,
      message: getApiErrorMessage(error, "Refund request failed"),
    }
  }
}

export async function approveRefundRequestAction(
  requestId: string,
): Promise<RefundRequestActionResult> {
  if (typeof requestId !== "string") {
    return { success: false, message: "A valid refund request ID is required." }
  }

  const normalizedRequestId = requestId.trim()
  if (!normalizedRequestId) {
    return { success: false, message: "A refund request ID is required." }
  }

  try {
    const response = await httpClient.post<unknown>(
      `/payments/refund-requests/${encodeURIComponent(normalizedRequestId)}/approve`,
      {},
    )
    return { success: response.success, message: response.message }
  } catch (error) {
    return {
      success: false,
      message: getApiErrorMessage(error, "Refund approval failed"),
    }
  }
}

export async function rejectRefundRequestAction(
  requestId: string,
  adminNote: string,
): Promise<RefundRequestActionResult> {
  if (typeof requestId !== "string" || typeof adminNote !== "string") {
    return {
      success: false,
      message: "A valid refund request ID and admin note are required.",
    }
  }

  const normalizedRequestId = requestId.trim()
  const normalizedAdminNote = adminNote.trim()
  if (!normalizedRequestId) {
    return { success: false, message: "A refund request ID is required." }
  }
  if (normalizedAdminNote.length < 1 || normalizedAdminNote.length > 1000) {
    return {
      success: false,
      message: "The admin note must be between 1 and 1000 characters.",
    }
  }

  try {
    const response = await httpClient.post<unknown>(
      `/payments/refund-requests/${encodeURIComponent(normalizedRequestId)}/reject`,
      { adminNote: normalizedAdminNote },
    )
    return { success: response.success, message: response.message }
  } catch (error) {
    return {
      success: false,
      message: getApiErrorMessage(error, "Refund rejection failed"),
    }
  }
}
