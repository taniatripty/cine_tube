import { Suspense } from "react"
import Link from "next/link"
import { ArrowLeft, UserRound } from "lucide-react"

import { Button } from "@/components/ui/button"
import { getCurrentUserAction } from "@/services/auth.services"
import ProfileForm from "./ProfileForm"

export default function MyProfilePage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:py-14">
      <header className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-red-600">
          Account
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">My Profile</h1>
        <p className="mt-2 text-muted-foreground">
          Update your display name and profile photo.
        </p>
      </header>

      <Suspense
        fallback={
          <div
            className="min-h-64 animate-pulse rounded-2xl border bg-card"
            role="status"
            aria-label="Loading profile"
            aria-busy="true"
          />
        }
      >
        <ProfileContent />
      </Suspense>
    </main>
  )
}

async function ProfileContent() {
  const user = await getCurrentUserAction()

  if (!user) {
    return (
      <div className="rounded-2xl border bg-card p-8 text-center">
        <UserRound
          className="mx-auto size-10 text-muted-foreground"
          aria-hidden="true"
        />
        <h2 className="mt-4 text-2xl font-bold">
          Sign in to view your profile
        </h2>
        <p className="mt-2 text-muted-foreground">
          Your profile information is available after you sign in.
        </p>
        <Button
          className="mt-6"
          nativeButton={false}
          render={<Link href="/login" />}
        >
          <ArrowLeft aria-hidden="true" />
          Sign in
        </Button>
      </div>
    )
  }

  return <ProfileForm user={user} />
}