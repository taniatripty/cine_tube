"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Loader2, Plus, Tag as TagIcon, Tags } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createTagAction } from "@/services/tag.services"
import type { Tag } from "@/types/tag.types"

type CreateTagManagerProps = {
  initialTags: Tag[]
  loadError?: string
}

export function CreateTagManager({
  initialTags,
  loadError,
}: CreateTagManagerProps) {
  const router = useRouter()
  const [tags, setTags] = useState(initialTags)
  const [name, setName] = useState("")
  const [isPending, setIsPending] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmedName = name.trim()

    if (!trimmedName) {
      toast.error("Enter a tag name.")
      return
    }

    setIsPending(true)

    try {
      const createTagPromise = createTagAction({ name: trimmedName }).then(
        (actionResult) => {
          if (!actionResult.success) {
            throw new Error(actionResult.message || "Could not create tag.")
          }
          return actionResult
        },
      )
      const result = await toast
        .promise(createTagPromise, {
          loading: "Creating tag...",
          success: (actionResult) =>
            actionResult.message || "Tag created successfully.",
          error: (error) =>
            error instanceof Error ? error.message : "Could not create tag.",
        })
        .unwrap()

      setName("")
      if (result.tag) {
        const createdTag = result.tag
        setTags((currentTags) =>
          currentTags.some((tag) => tag.id === createdTag.id)
            ? currentTags
            : [...currentTags, createdTag].sort((a, b) =>
                a.name.localeCompare(b.name),
              ),
        )
      }
      router.refresh()
    } catch (error) {
      console.error("Create tag form submission failed:", error)
    } finally {
      setIsPending(false)
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(280px,0.8fr)_minmax(0,1.2fr)]">
      <section className="h-fit rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-red-600/10 text-red-600">
            <TagIcon className="size-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-semibold">New tag</h2>
            <p className="text-sm text-muted-foreground">
              Add a label for users to categorize reviews.
            </p>
          </div>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="tag-name">Tag name</Label>
            <Input
              id="tag-name"
              name="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Mind-bending"
              autoComplete="off"
              required
              disabled={isPending}
            />
          </div>
          <Button
            type="submit"
            className="w-full"
            disabled={isPending || !name.trim()}
          >
            {isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Creating...
              </>
            ) : (
              <>
                <Plus className="size-4" aria-hidden="true" />
                Create tag
              </>
            )}
          </Button>
        </form>
      </section>

      <section className="rounded-2xl border bg-card shadow-xs">
        <div className="flex items-center justify-between gap-3 border-b px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-semibold">Existing tags</h2>
            <p className="text-sm text-muted-foreground">
              {tags.length} {tags.length === 1 ? "tag" : "tags"}
            </p>
          </div>
          <Tags
            className="size-5 text-muted-foreground"
            aria-hidden="true"
          />
        </div>

        {loadError && tags.length === 0 ? (
          <p
            className="m-5 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
            role="alert"
          >
            {loadError}
          </p>
        ) : tags.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">
            No tags yet. Create the first one using the form.
          </p>
        ) : (
          <ul className="divide-y">
            {tags.map((tag) => (
              <li
                key={tag.id}
                className="flex items-center justify-between gap-4 px-5 py-3.5 sm:px-6"
              >
                <span className="inline-flex min-w-0 items-center gap-2 font-medium">
                  <TagIcon
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <span className="truncate">{tag.name}</span>
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {tag._count?.reviews ?? 0} reviews
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
