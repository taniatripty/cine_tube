import { httpClient } from "@/lib/axios/httpClient"
import type { ApiResponse } from "@/types/api.types"

type AdminStatsUser = {
  id: string
  name: string | null
  image: string | null
}

type AdminStatsMedia = {
  id: string
  title: string
  poster?: string | null
}

export type AdminStats = {
  summary: {
    totalUsers: number
    activeUsers: number
    pendingReviews: number
    publishedContent: number
    payments: {
      total: number
      paid: number
      unpaid: number
      refunded: number
      revenueByCurrency: { currency: string; amount: string }[]
    }
  }
  pendingReviews: {
    id: string
    rating: number
    content: string
    createdAt: string
    user: AdminStatsUser
    media: AdminStatsMedia
  }[]
  publishedContent: {
    id: string
    title: string
    type: string
    poster: string | null
    releaseYear: number | null
    reviewCount: number
    averageRating: number | string | null
    createdAt: string
  }[]
  recentPayments: {
    id: string
    amount: string
    currency: string
    purpose: string
    status: string
    createdAt: string
    paidAt: string | null
    user: { id: string; name: string | null }
  }[]
  recentActivity: (
    | {
        type: "USER_REGISTERED"
        createdAt: string
        user: AdminStatsUser & { createdAt: string }
      }
    | {
        type: "REVIEW_SUBMITTED"
        createdAt: string
        user: AdminStatsUser
        review: { id: string; content: string; status: string }
        media: AdminStatsMedia
      }
    | {
        type: "COMMENT_POSTED"
        createdAt: string
        user: AdminStatsUser
        comment: { id: string; content: string; status: string }
        review: { id: string; media: { id: string; title: string } }
      }
  )[]
}

export type UserStats = {
  account: {
    createdAt: string
    status: string
  }
  contributions: {
    reviews: {
      total: number
      pending: number
      approved: number
      rejected: number
      unpublished: number
    }
    comments: number
  }
  engagement: {
    watchlistItems: number
  }
  payments: {
    total: number
    paid: number
    unpaid: number
    refunded: number
    paidAmountByCurrency: { currency: string; amount: string }[]
  }
  mediaAccess: {
    total: number
    byType: Record<string, number>
  }
  subscriptions: {
    total: number
    byStatus: Record<string, number>
  }
  charts: {
    monthlyActivity: {
      month: string
      reviews: number
      comments: number
      payments: number
      watchlist: number
    }[]
    reviewStatus: { name: string; value: number }[]
    paymentStatus: { name: string; value: number }[]
    mediaAccess: { name: string; value: number }[]
    subscriptions: { name: string; value: number }[]
  }
}

export async function getAdminStats(): Promise<ApiResponse<AdminStats>> {
  return httpClient.get<AdminStats>("/stats")
}

export async function getMyStats(): Promise<ApiResponse<UserStats>> {
  return httpClient.get<UserStats>("/stats/me")
}
