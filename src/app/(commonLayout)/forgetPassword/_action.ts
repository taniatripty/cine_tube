"use server"

import axios from "axios"

import { httpClient } from "@/lib/axios/httpClient"
import type { ApiErrorResponse, ApiResponse } from "@/types/api.types"

type ActionResult = {
  success: boolean
  message: string
}

const isEmail = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

export async function forgetPasswordAction(
  email: string
): Promise<ActionResult> {
  if (typeof email !== "string" || !isEmail(email.trim())) {
    return { success: false, message: "Enter a valid email address." }
  }

  try {
    const response: ApiResponse<unknown> = await httpClient.post<unknown>(
      "/auth/forget-password",
      { email: email.trim() }
    )

    return {
      success: response.success,
      message: response.success
        ? "If your account is verified, a password reset code has been sent to your email."
        : response.message || "Could not send a password reset code.",
    }
  } catch (error) {
    if (axios.isAxiosError<ApiErrorResponse>(error)) {
      return {
        success: false,
        message:
          error.response?.data?.message ??
          `Could not send a password reset code: ${error.message}`,
      }
    }

    console.error("Password reset request failed:", error)
    return {
      success: false,
      message: "Could not send a password reset code due to an unexpected error.",
    }
  }
}
