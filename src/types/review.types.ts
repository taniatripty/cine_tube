import type { ApiErrorResponse } from "@/types/api.types"
import type {
  ContentReactionType,
  ReactionActionResult,
  ReactionCountGroup,
} from "@/types/reaction.types"

export type ReviewMedia = {
  id: string
  title: string
  synopsis: string
  poster: string | null
  backdrop: string | null
  type: string
  releaseYear: number | null
  averageRating: number | null
  reviewCount: number
}

export type ReviewLike = {
  userId: string
  reviewId: string
  type: ContentReactionType
  createdAt: string
}

export type CommentLike = {
  userId: string
  commentId: string
  type: ContentReactionType
  createdAt: string
}

export type ReviewComment = {
  id: string
  userId: string
  reviewId: string
  parentId: string | null
  content: string
  status: string
  moderatedById: string | null
  moderatedAt: string | null
  createdAt: string
  updatedAt: string
  commentLikes: CommentLike[]
}

export type ReviewTag = {
  id: string
  name: string
  slug?: string
}

export type ReviewStatus = "PENDING" | "APPROVED" | "REJECTED" | "UNPUBLISHED"

export type AdminReviewUser = {
  id: string
  name: string
  email: string
  image: string | null
}

export type MyReview = {
  id: string
  userId: string
  mediaId: string
  rating: number
  content: string
  isSpoiler: boolean
  status: string
  moderatedById: string | null
  moderatedAt: string | null
  moderationNote: string | null
  createdAt: string
  updatedAt: string
  media: ReviewMedia
  tags?: ReviewTag[]
  reviewLikes: ReviewLike[]
  comments: ReviewComment[]
}

export type AdminReview = MyReview & {
  user?: AdminReviewUser | null
}

export type CreateReviewInput = {
  mediaId: string
  rating: number
  content: string
  isSpoiler?: boolean
  tagIds?: string[]
}

export type CreateReviewActionResult = Pick<
  ApiErrorResponse,
  "success" | "message"
>

export type ReviewReactionActionResult = ReactionActionResult

export type ReviewReactionApiData = {
  reaction: { type: ContentReactionType } | null
  reactionCounts: ReactionCountGroup[]
}

export type UpdateReviewInput = {
  rating?: number
  content?: string
  isSpoiler?: boolean
  tagIds?: string[]
}

export type UpdateReviewActionResult = Pick<
  ApiErrorResponse,
  "success" | "message"
>

export type DeleteReviewActionResult = Pick<
  ApiErrorResponse,
  "success" | "message"
>

export type ModerateReviewInput = {
  status: ReviewStatus
  moderationNote?: string
}

export type ModerateReviewActionResult = Pick<
  ApiErrorResponse,
  "success" | "message"
>
