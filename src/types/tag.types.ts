import type { ApiErrorResponse } from "@/types/api.types"

export type Tag = {
  id: string
  name: string
  slug?: string
  createdAt?: string
  _count?: {
    reviews: number
  }
}

export type CreateTagInput = {
  name: string
}

export type CreateTagActionResult = Pick<
  ApiErrorResponse,
  "success" | "message"
> & {
  tag?: Tag
}
