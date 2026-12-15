import { httpClient } from "@/lib/axios/httpClient"
import type { ApiResponse } from "@/types/api.types"

export type PaymentMedia = {
  id: string
  title: string
  synopsis: string
  poster: string | null
  backdrop: string | null
  type: string
  releaseDate: string | null
  releaseYear: number | null
  runtime: number | null
  mediaAvailabilities?: {
    id: string
    streamingUrl: string
    Platform: {
      name: string
    }
  }[]
}

export type PaymentMediaAccess = {
  id: string
  mediaId: string
  type: string
  expiresAt: string | null
  revokedAt: string | null
  media: PaymentMedia
}

export type PaymentRecord = {
  id: string
  purpose: string
  currency: string
  amount: string
  status: string
  transactionId: string
  invoiceUrl: string | null
  paidAt: string | null
  createdAt: string
  mediaAccesses: PaymentMediaAccess[]
  refundRequests?: {
    mediaId: string | null
    status: string
  }[]
}

export type RefundRequestRecord = {
  id: string
  paymentId: string
  mediaId?: string | null
  userId: string
  reason: string
  status: string
  adminNote: string | null
  createdAt: string
  reviewedAt: string | null
  payment: {
    id: string
    status: string
    amount: string
    currency: string
    purpose: string
  }
  user: {
    id: string
    name: string
    email: string
  }
  reviewedBy: {
    id: string
    name: string
    email: string
  } | null
}

export async function getMyPayments<TData = unknown>(): Promise<
  ApiResponse<TData>
> {
  return httpClient.get<TData>("/payments")
}

export async function getRefundRequests(): Promise<
  ApiResponse<RefundRequestRecord[]>
> {
  return httpClient.get<RefundRequestRecord[]>("/payments/refund-requests")
}
