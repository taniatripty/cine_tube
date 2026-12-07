"use client"

import { Search } from "lucide-react"
import { useRouter } from "next/navigation"
import type { FormEvent } from "react"

import { Button } from "@/components/ui/button"

type MediaSearchFiltersProps = {
  initialValues: Record<string, string>
  basePath?: string
  mediaLabel?: string
}

const inputClassName =
  "h-10 rounded-md border bg-background px-3 text-sm font-normal"

export default function MediaSearchFilters({
  initialValues,
  basePath = "/",
  mediaLabel = "all media",
}: MediaSearchFiltersProps) {
  const router = useRouter()

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)
    const query = new URLSearchParams()

    formData.forEach((value, key) => {
      if (typeof value === "string" && value.trim()) {
        query.set(key, value.trim())
      }
    })

    const queryString = query.toString()
    router.push(queryString ? `${basePath}?${queryString}` : basePath)
  }

  return (
    <form onSubmit={handleSubmit} className="mb-6 space-y-3">
      <div className="flex w-full max-w-xl gap-2">
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            id="media-search"
            type="search"
            name="searchTerm"
            defaultValue={initialValues.searchTerm ?? ""}
            placeholder={
              mediaLabel === "all media"
                ? "Search movies, shows, genres, people..."
                : `Search ${mediaLabel}, genres, people...`
            }
            aria-label={`Search ${mediaLabel}`}
            className="h-10 w-full rounded-md border bg-background pl-9 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        <Button type="submit">Search</Button>
      </div>

      <details
        open={Object.keys(initialValues).some((key) => key !== "searchTerm")}
        className="max-w-4xl rounded-xl border bg-card px-4 py-3"
      >
        <summary className="cursor-pointer text-sm font-medium">
          Filter media
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="grid gap-1.5 text-sm font-medium">
            Release year
            <input
              type="number"
              name="releaseYear"
              min="0"
              step="1"
              defaultValue={initialValues.releaseYear ?? ""}
              placeholder="e.g. 2026"
              className={inputClassName}
            />
          </label>

          <label className="grid gap-1.5 text-sm font-medium">
            Premium
            <select
              name="isPremium"
              defaultValue={initialValues.isPremium ?? ""}
              className={inputClassName}
            >
              <option value="">Any</option>
              <option value="true">Premium</option>
              <option value="false">Non-premium</option>
            </select>
          </label>

          <label className="grid gap-1.5 text-sm font-medium">
            Average rating
            <input
              type="number"
              name="averageRating"
              min="0"
              max="5"
              step="any"
              defaultValue={initialValues.averageRating ?? ""}
              placeholder="e.g. 4.5"
              className={inputClassName}
            />
          </label>

          <label className="grid gap-1.5 text-sm font-medium">
            Status
            <select
              name="status"
              defaultValue={initialValues.status ?? ""}
              className={inputClassName}
            >
              <option value="">Any status</option>
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </label>

          <label className="grid gap-1.5 text-sm font-medium">
            Genre
            <input
              type="search"
              name="genres.name"
              defaultValue={initialValues["genres.name"] ?? ""}
              placeholder="e.g. thriller"
              className={inputClassName}
            />
          </label>
        </div>

        <div className="mt-4">
          <Button type="submit" variant="outline">
            Apply filters
          </Button>
        </div>
      </details>
    </form>
  )
}
