"use server"

import axios from "axios"

import { httpClient } from "@/lib/axios/httpClient"
import type { ApiErrorResponse, ApiResponse } from "@/types/api.types"
import type {
  CreateTagActionResult,
  CreateTagInput,
  Tag,
} from "@/types/tag.types"

export async function getAllTags(): Promise<ApiResponse<Tag[]>> {
  return httpClient.get<Tag[]>("/tags/all")
}

export async function createTagAction(
  payload: CreateTagInput,
): Promise<CreateTagActionResult> {
  if (
    typeof payload !== "object" ||
    payload === null ||
    typeof payload.name !== "string" ||
    !payload.name.trim()
  ) {
    return {
      success: false,
      message: "Tag name is required.",
    }
  }

  try {
    const response = await httpClient.post<Tag>("/tags", {
      name: payload.name.trim(),
    })

    return {
      success: response.success,
      message: response.message,
      tag: response.data,
    }
  } catch (error) {
    if (axios.isAxiosError<ApiErrorResponse>(error)) {
      return {
        success: false,
        message:
          error.response?.data?.message ?? `Tag creation failed: ${error.message}`,
      }
    }

    console.error("Tag creation failed:", error)
    return {
      success: false,
      message: "Tag creation failed due to an unexpected error.",
    }
  }
}