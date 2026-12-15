"use server"

import axios from "axios"

import { httpClient } from "@/lib/axios/httpClient"
import type { ApiResponse } from "@/types/api.types"

export type UserProfile = {
  id: string
  name: string
  email: string
  emailVerified: boolean
  image: string | null
  role: string
  status: string
  createdAt: string
  updatedAt: string
}

export type UpdateProfileResult = {
  success: boolean
  message: string
  data?: UserProfile
}

const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const responseData: unknown = error.response?.data
    if (
      typeof responseData === "object" &&
      responseData !== null &&
      "message" in responseData &&
      typeof responseData.message === "string"
    ) {
      return responseData.message
    }

    return error.message || "Profile update failed. Please try again."
  }

  console.error("Profile update failed:", error)
  return "Profile update failed due to an unexpected error."
}

export async function updateProfileAction(
  formData: FormData,
): Promise<UpdateProfileResult> {
  const nameValue = formData.get("name")
  const imageValue = formData.get("image")
  const name = typeof nameValue === "string" ? nameValue.trim() : undefined
  const imageFile =
    imageValue instanceof File && imageValue.size > 0 ? imageValue : null
  const imageUrl = typeof imageValue === "string" ? imageValue.trim() : undefined

  if (
    name === undefined &&
    imageUrl === undefined &&
    !imageFile
  ) {
    return {
      success: false,
      message: "Update your name or choose a profile image.",
    }
  }

  try {
    let response: ApiResponse<UserProfile>

    if (imageFile) {
      const uploadData = new FormData()
      if (name !== undefined) {
        uploadData.append("name", name)
      }
      uploadData.append("image", imageFile, imageFile.name || "profile-image")

      response = await httpClient.patch<UserProfile>(
        "/users/profile",
        uploadData,
        { headers: { "Content-Type": "multipart/form-data" } },
      )
    } else {
      const payload = {
        ...(name !== undefined ? { name } : {}),
        ...(imageUrl !== undefined ? { image: imageUrl } : {}),
      }
      response = await httpClient.patch<UserProfile>("/users/profile", payload)
    }

    return {
      success: response.success,
      message: response.message,
      ...(response.data ? { data: response.data } : {}),
    }
  } catch (error) {
    console.error("Profile update failed:", error)
    return {
      success: false,
      message: getErrorMessage(error),
    }
  }
}