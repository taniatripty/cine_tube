"use server"

import axios from "axios"
import { revalidatePath } from "next/cache"

import type { ApiErrorResponse } from "@/types/api.types"
import {
  MONTHLY_SUBSCRIPTION_PRICE_ID,
  THREE_MONTH_SUBSCRIPTION_PRICE_ID,
  WEEKLY_SUBSCRIPTION_PRICE_ID,
} from "@/services/subscription.config"
import {
  cancelSubscription,
  createSubscriptionCheckout,
} from "@/services/subscription.services"

export type SubscriptionActionResult = {
  success: boolean
  message: string
  checkoutUrl?: string
  requiresAuth?: boolean
}

const getFailureResult = (
  error: unknown,
  fallback: string,
): SubscriptionActionResult => {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    if (error.response?.status === 401) {
      return {
        success: false,
        message: "Sign in to manage your subscription.",
        requiresAuth: true,
      }
    }

    return {
      success: false,
      message:
        error.response?.data?.message ?? `${fallback}: ${error.message}`,
    }
  }

  console.error(fallback, error)
  return {
    success: false,
    message: `${fallback}. Please try again.`,
  }
}

export async function createSubscriptionCheckoutAction(
  stripePriceId: string,
): Promise<SubscriptionActionResult> {
  if (typeof stripePriceId !== "string" || !stripePriceId.trim()) {
    return { success: false, message: "A Stripe price is required." }
  }

  const normalizedPriceId = stripePriceId.trim()
  const availablePriceIds = [
    WEEKLY_SUBSCRIPTION_PRICE_ID,
    MONTHLY_SUBSCRIPTION_PRICE_ID,
    THREE_MONTH_SUBSCRIPTION_PRICE_ID,
  ].filter((priceId): priceId is string => Boolean(priceId?.trim()))

  if (!availablePriceIds.includes(normalizedPriceId)) {
    return {
      success: false,
      message: "This subscription plan is not available.",
    }
  }

  try {
    const response = await createSubscriptionCheckout(normalizedPriceId)
    if (!response.success) {
      return { success: false, message: response.message }
    }

    const checkoutUrl = response.data?.checkoutUrl
    if (!checkoutUrl) {
      console.error("Subscription checkout response did not include a URL.")
      return {
        success: false,
        message: "Could not open Stripe Checkout. Please try again.",
      }
    }

    let parsedCheckoutUrl: URL
    try {
      parsedCheckoutUrl = new URL(checkoutUrl)
    } catch {
      console.error("Subscription checkout response contained an invalid URL.")
      return {
        success: false,
        message: "Could not open Stripe Checkout. Please try again.",
      }
    }

    if (parsedCheckoutUrl.protocol !== "https:") {
      console.error("Subscription checkout response used a non-HTTPS URL.")
      return {
        success: false,
        message: "Could not open Stripe Checkout. Please try again.",
      }
    }

    return {
      success: true,
      message: response.message,
      checkoutUrl: parsedCheckoutUrl.toString(),
    }
  } catch (error) {
    return getFailureResult(error, "Could not create subscription checkout")
  }
}

export async function cancelSubscriptionAction(
  subscriptionId: string,
): Promise<SubscriptionActionResult> {
  if (typeof subscriptionId !== "string" || !subscriptionId.trim()) {
    return { success: false, message: "A subscription ID is required." }
  }

  try {
    const response = await cancelSubscription(subscriptionId.trim())
    if (!response.success) {
      return { success: false, message: response.message }
    }

    revalidatePath("/user/dashboard/subscriptions")
    return { success: true, message: response.message }
  } catch (error) {
    return getFailureResult(error, "Could not cancel subscription")
  }
}
