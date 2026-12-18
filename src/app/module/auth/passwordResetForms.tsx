"use client"

import Link from "next/link"
import { useState } from "react"
import { useForm } from "@tanstack/react-form"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import AppField from "@/components/shared/form/Appfield"
import AppSubmitButton from "@/components/shared/form/AppSubmitButton"

type ActionResult = {
  success: boolean
  message: string
}

type ForgotPasswordFormProps = {
  onSubmit: (email: string) => Promise<ActionResult>
}

type ResetPasswordFormProps = {
  onSubmit: (payload: {
    email: string
    otp: string
    newPassword: string
  }) => Promise<ActionResult>
  initialEmail?: string
}

const isEmail = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

export function ForgotPasswordForm({ onSubmit }: ForgotPasswordFormProps) {
  const router = useRouter()
  const [result, setResult] = useState<ActionResult | null>(null)

  const form = useForm({
    defaultValues: { email: "" },
    onSubmit: async ({ value }) => {
      setResult(null)
      try {
        const actionResult = await onSubmit(value.email)
        setResult(actionResult)

        if (actionResult.success) {
          toast.success("Reset code requested", {
            description: actionResult.message,
          })
          router.push(
            `/resetPassword?email=${encodeURIComponent(value.email.trim())}`
          )
        } else {
          toast.error("Could not request reset code", {
            description: actionResult.message,
          })
        }
      } catch (error) {
        console.error("Password reset request failed:", error)
        const actionResult = {
          success: false,
          message: "Could not request a reset code. Please try again.",
        }
        setResult(actionResult)
        toast.error("Could not request reset code", {
          description: actionResult.message,
        })
      }
    },
  })

  return (
    <form
      className="space-y-4"
      noValidate
      onSubmit={async (event) => {
        event.preventDefault()
        event.stopPropagation()
        await form.handleSubmit()
      }}
    >
      {result && (
        <p
          className={
            result.success
              ? "text-sm text-muted-foreground"
              : "text-sm text-destructive"
          }
          role={result.success ? "status" : "alert"}
        >
          {result.message}
          {result.success && (
            <>
              {" "}
              <Link
                href="/resetPassword"
                className="font-medium text-foreground underline-offset-4 hover:underline"
              >
                Enter your code
              </Link>
            </>
          )}
        </p>
      )}

      <form.Field
        name="email"
        validators={{
          onBlur: ({ value }) =>
            isEmail(value.trim()) ? undefined : "Enter a valid email address",
        }}
      >
        {(field) => (
          <AppField
            field={field}
            label="Email"
            placeholder="you@example.com"
            type="email"
          />
        )}
      </form.Field>

      <form.Subscribe selector={(state) => state.isSubmitting}>
        {(isPending) => (
          <AppSubmitButton isPending={isPending}>
            Send reset code
          </AppSubmitButton>
        )}
      </form.Subscribe>
    </form>
  )
}

export function ResetPasswordForm({
  onSubmit,
  initialEmail = "",
}: ResetPasswordFormProps) {
  const [result, setResult] = useState<ActionResult | null>(null)

  const form = useForm({
    defaultValues: {
      email: initialEmail,
      otp: "",
      newPassword: "",
      confirmPassword: "",
    },
    onSubmit: async ({ value }) => {
      setResult(null)
      try {
        const actionResult = await onSubmit({
          email: value.email,
          otp: value.otp,
          newPassword: value.newPassword,
        })
        setResult(actionResult)

        if (actionResult.success) {
          toast.success("Password reset", {
            description: actionResult.message,
          })
        } else {
          toast.error("Could not reset password", {
            description: actionResult.message,
          })
        }
      } catch (error) {
        console.error("Password reset failed:", error)
        const actionResult = {
          success: false,
          message: "Could not reset your password. Please try again.",
        }
        setResult(actionResult)
        toast.error("Could not reset password", {
          description: actionResult.message,
        })
      }
    },
  })

  return (
    <form
      className="space-y-4"
      noValidate
      onSubmit={async (event) => {
        event.preventDefault()
        event.stopPropagation()
        await form.handleSubmit()
      }}
    >
      {result && (
        <p
          className={
            result.success
              ? "text-sm text-muted-foreground"
              : "text-sm text-destructive"
          }
          role={result.success ? "status" : "alert"}
        >
          {result.message}
          {result.success && (
            <>
              {" "}
              <Link
                href="/login"
                className="font-medium text-foreground underline-offset-4 hover:underline"
              >
                Sign in
              </Link>
            </>
          )}
        </p>
      )}

      <form.Field
        name="email"
        validators={{
          onBlur: ({ value }) =>
            isEmail(value.trim()) ? undefined : "Enter a valid email address",
        }}
      >
        {(field) => (
          <AppField
            field={field}
            label="Email"
            placeholder="you@example.com"
            type="email"
          />
        )}
      </form.Field>

      <form.Field
        name="otp"
        validators={{
          onBlur: ({ value }) =>
            value.trim() ? undefined : "Reset code is required",
        }}
      >
        {(field) => (
          <AppField
            field={field}
            label="Reset code"
            placeholder="Enter the code from your email"
            type="text"
          />
        )}
      </form.Field>

      <form.Field
        name="newPassword"
        validators={{
          onBlur: ({ value }) =>
            value.length >= 8
              ? undefined
              : "Password must be at least 8 characters",
        }}
      >
        {(field) => (
          <AppField
            field={field}
            label="New password"
            placeholder="At least 8 characters"
            type="password"
          />
        )}
      </form.Field>

      <form.Field
        name="confirmPassword"
        validators={{
          onChangeListenTo: ["newPassword"],
          onBlur: ({ value, fieldApi }) => {
            return value === fieldApi.form.getFieldValue("newPassword")
              ? undefined
              : "Passwords do not match"
          },
          onSubmit: ({ value, fieldApi }) =>
            value === fieldApi.form.getFieldValue("newPassword")
              ? undefined
              : "Passwords do not match",
        }}
      >
        {(field) => (
          <AppField
            field={field}
            label="Confirm new password"
            placeholder="Re-enter your new password"
            type="password"
          />
        )}
      </form.Field>

      <form.Subscribe selector={(state) => state.isSubmitting}>
        {(isPending) => (
          <AppSubmitButton isPending={isPending}>
            Reset password
          </AppSubmitButton>
        )}
      </form.Subscribe>
    </form>
  )
}
