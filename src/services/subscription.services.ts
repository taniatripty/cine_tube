"use server"

import { httpClient } from "@/lib/axios/httpClient"
import type { ApiResponse } from "@/types/api.types"

export type SubscriptionPayment = {
  id?: string
  amount?: number | string | null
  currency?: string | null
  status?: string | null
  invoiceUrl?: string | null
  paidAt?: string | null
  createdAt?: string | null
}

export type UserSubscription = {
  id: string
  stripeSubscriptionId: string
  status?: string
  cancelAtPeriodEnd: boolean
  createdAt: string
  currentPeriodEnd?: string | null
  payment?: SubscriptionPayment[] | null
}

export type SubscriptionCheckoutResponse = {
  checkoutUrl: string | null
  sessionId: string
  paymentId: string
}

export async function createSubscriptionCheckout(
  stripePriceId: string,
): Promise<ApiResponse<SubscriptionCheckoutResponse>> {
  return httpClient.post<SubscriptionCheckoutResponse>(
    "/subscriptions/checkout",
    { stripePriceId },
  )
}

export async function getMySubscriptions(): Promise<
  ApiResponse<UserSubscription[]>
> {
  return httpClient.get<UserSubscription[]>("/subscriptions")
}

export async function cancelSubscription(
  subscriptionId: string,
): Promise<ApiResponse<UserSubscription>> {
  return httpClient.post<UserSubscription>(
    `/subscriptions/${encodeURIComponent(subscriptionId)}/cancel`,
    {},
  )
}