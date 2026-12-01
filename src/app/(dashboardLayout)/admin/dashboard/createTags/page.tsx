import { Suspense } from "react"
import { AlertCircle, Tags } from "lucide-react"

import { getAllTags } from "@/services/tag.services"
import type { Tag } from "@/types/tag.types"
import { CreateTagManager } from "./CreateTagManager"

async function CreateTagsContent() {
  let tags: Tag[] = []
  let errorMessage: string | undefined

  try {
    const response = await getAllTags()
    if (response.success && Array.isArray(response.data)) {
      tags = response.data
    } else {
      errorMessage = response.message || "Could not load existing tags."
    }
  } catch (error) {
    console.error("Failed to load tags for administration:", error)
    errorMessage = "Could not load existing tags. You can still create a tag."
  }

  return (
    <>
      {errorMessage && (
        <div
          className="flex items-center gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-700 dark:text-amber-300"
          role="status"
        >
          <AlertCircle className="size-5 shrink-0" aria-hidden="true" />
          <p>{errorMessage}</p>
        </div>
      )}

      <CreateTagManager
        key={tags.map((tag) => tag.id).join(",")}
        initialTags={tags}
        loadError={errorMessage}
      />
    </>
  )
}

export default function CreateTagsPage() {
  return (
    <div className="space-y-6 p-4 sm:p-6">
      <header className="space-y-1">
        <div className="inline-flex items-center gap-2 rounded-full border border-red-600/20 bg-red-600/10 px-3 py-1 text-xs font-medium text-red-600">
          <Tags className="size-3.5" aria-hidden="true" />
          Tag Management
        </div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Create Tags
        </h1>
        <p className="text-sm text-muted-foreground">
          Create and manage the tags available for user reviews.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="rounded-2xl border bg-card p-6 text-sm text-muted-foreground">
            Loading tags...
          </div>
        }
      >
        <CreateTagsContent />
      </Suspense>
    </div>
  )
}