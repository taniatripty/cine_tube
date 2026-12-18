"use server"

import axios from "axios"

import { httpClient } from "@/lib/axios/httpClient"
import type { ApiErrorResponse, ApiResponse } from "@/types/api.types"

type ResetPasswordPayload = {
  email: string
  otp: string
  newPassword: string
}

type ActionResult = {
  success: boolean
  message: string
}

const isEmail = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

export async function resetPasswordAction(
  payload: ResetPasswordPayload
): Promise<ActionResult> {
  if (
    typeof payload?.email !== "string" ||
    !isEmail(payload.email.trim()) ||
    typeof payload.otp !== "string" ||
    !payload.otp.trim() ||
    typeof payload.newPassword !== "string" ||
    payload.newPassword.length < 8
  ) {
    return {
      success: false,
      message: "Enter a valid email, reset code, and password of at least 8 characters.",
    }
  }

  try {
    const response: ApiResponse<unknown> = await httpClient.post<unknown>(
      "/auth/reset-password",
      {
        email: payload.email.trim(),
        otp: payload.otp.trim(),
        newPassword: payload.newPassword,
      }
    )

    return {
      success: response.success,
      message: response.success
        ? "Your password has been reset. You can now sign in with your new password."
        : response.message || "Could not reset your password.",
    }
  } catch (error) {
    if (axios.isAxiosError<ApiErrorResponse>(error)) {
      return {
        success: false,
        message:
          error.response?.data?.message ??
          `Could not reset your password: ${error.message}`,
      }
    }

    console.error("Password reset failed:", error)
    return {
      success: false,
      message: "Could not reset your password due to an unexpected error.",
    }
  }
}
