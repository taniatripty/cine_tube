"use client"

import { useEffect, useState, type FormEvent } from "react"
import { Camera, LoaderCircle, Save, UserRound } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { updateProfileAction } from "@/services/user.services"
import type { UpdateProfileResult } from "@/services/user.services"
import type { UserInfo } from "@/services/auth.services"

type ProfileFormProps = {
  user: Pick<UserInfo, "name" | "email" | "role" | "image">
}

export default function ProfileForm({ user }: ProfileFormProps) {
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [previewImage, setPreviewImage] = useState<string | null>(
    user.image ?? null,
  )
  const [result, setResult] = useState<UpdateProfileResult | null>(null)
  const [isPending, setIsPending] = useState(false)

  useEffect(() => {
    if (!previewImage?.startsWith("blob:")) {
      return
    }

    return () => URL.revokeObjectURL(previewImage)
  }, [previewImage])

  const handleImageChange = (file: File | null) => {
    setSelectedImage(file)
    setPreviewImage(file ? URL.createObjectURL(file) : user.image ?? null)
    setResult(null)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsPending(true)
    setResult(null)

    const formData = new FormData(event.currentTarget)
    const name = String(formData.get("name") ?? "").trim()

    try {
      formData.set("name", name)
      const response = await updateProfileAction(formData)
      setResult(response)

      if (response.success) {
        setSelectedImage(null)
        if (response.data?.image !== undefined) {
          setPreviewImage(response.data.image)
        }
      }
    } catch (error) {
      console.error("Profile update failed:", error)
      setResult({
        success: false,
        message: "Profile update failed. Please try again.",
      })
    } finally {
      setIsPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <section className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <div
            className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-full border bg-muted text-muted-foreground"
            style={
              previewImage
                ? {
                    backgroundImage: `url("${previewImage}")`,
                    backgroundPosition: "center",
                    backgroundSize: "cover",
                  }
                : undefined
            }
            role={previewImage ? "img" : undefined}
            aria-label={previewImage ? `${user.name} profile image` : undefined}
          >
            {!previewImage && (
              <UserRound className="size-10" aria-hidden="true" />
            )}
          </div>

          <div className="space-y-3">
            <div>
              <h2 className="font-semibold">Profile photo</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Choose an image to personalize your account.
              </p>
            </div>
            <Label
              htmlFor="profile-image"
              className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors hover:bg-muted"
            >
              <Camera className="size-4" aria-hidden="true" />
              Choose image
            </Label>
            <Input
              id="profile-image"
              name="image"
              type="file"
              accept="image/*"
              className="sr-only"
              disabled={isPending}
              onChange={(event) =>
                handleImageChange(event.currentTarget.files?.[0] ?? null)
              }
            />
            {selectedImage && (
              <p className="text-xs text-muted-foreground">
                Selected: {selectedImage.name}
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="profile-name">Name</Label>
            <Input
              id="profile-name"
              name="name"
              defaultValue={user.name}
              autoComplete="name"
              required
              maxLength={100}
              disabled={isPending}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-email">Email</Label>
            <Input
              id="profile-email"
              value={user.email}
              autoComplete="email"
              readOnly
              disabled
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-role">Account type</Label>
            <Input
              id="profile-role"
              value={user.role ?? "USER"}
              readOnly
              disabled
            />
          </div>
        </div>
      </section>

      {result && (
        <p
          className={`rounded-xl border px-4 py-3 text-sm ${
            result.success
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200"
              : "border-destructive/30 bg-destructive/10 text-destructive"
          }`}
          role={result.success ? "status" : "alert"}
        >
          {result.message}
        </p>
      )}

      <div className="flex justify-end">
        <Button type="submit" disabled={isPending}>
          {isPending ? (
            <LoaderCircle className="animate-spin" aria-hidden="true" />
          ) : (
            <Save aria-hidden="true" />
          )}
          {isPending ? "Saving profile..." : "Save changes"}
        </Button>
      </div>
    </form>
  )
}
