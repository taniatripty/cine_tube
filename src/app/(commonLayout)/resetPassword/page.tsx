import Link from "next/link"

import { ResetPasswordForm } from "@/app/module/auth/passwordResetForms"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

import { resetPasswordAction } from "./_action"

export default function ResetPasswordPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">Reset your password</CardTitle>
          <CardDescription>
            Enter the email address, reset code, and a new password.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ResetPasswordForm onSubmit={resetPasswordAction} />
          <p className="text-center text-sm text-muted-foreground">
            Need a reset code?{" "}
            <Link
              href="/forgetPassword"
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              Request one
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  )
}
