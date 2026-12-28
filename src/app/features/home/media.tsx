import { Clock3, Film, Star } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { isAuthenticationError } from "@/lib/axios/httpClient"
import {
  getAllMedia,
  type MediaListQuery,
} from "@/services/media.services"
import type { Pagination } from "@/types/api.types"
import MediaSearchFilters from "./MediaSearchFilters"

const parsePositiveInteger = (
  value: string | string[] | undefined,
  fallback: number,
): number => {
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
    return fallback
  }

  const parsed = Number(value)
  return Number.isSafeInteger(parsed) ? parsed : fallback
}

type MediaGenre = {
  id: string
  name: string
}

type MediaItem = {
  id: string
  title: string
  synopsis: string
  poster: string | null
  type: string
  releaseYear: number | null
  runtime: number | null
  isPremium: boolean
  averageRating: number
  reviewCount: number
  genres: MediaGenre[]
}

const formatRuntime = (runtime: number | null): string | null => {
  if (runtime === null || runtime <= 0) return null

  const hours = Math.floor(runtime / 60)
  const minutes = runtime % 60

  if (hours === 0) return `${minutes}m`
  return minutes === 0 ? `${hours}h` : `${hours}h ${minutes}m`
}

type MediaProps = {
  searchParams: Promise<{
    [key: string]: string | string[] | undefined
  }>
  mediaType?: "MOVIE" | "SERIES"
  basePath?: string
  title?: string
  eyebrow?: string
}

export default async function Media({
  searchParams,
  mediaType,
  basePath = "/",
  title = "Explore titles",
  eyebrow = "Your next favorite",
}: MediaProps) {
  const params = await searchParams
  const searchTerm =
    typeof params.searchTerm === "string" ? params.searchTerm.trim() : ""
  const page = parsePositiveInteger(params.page, 1)
  const filters: Record<string, string> = {}
  for (const key of [
    "releaseYear",
    "isPremium",
    "averageRating",
    "status",
    "genres.name",
  ]) {
    const value = params[key]
    if (typeof value === "string" && value.trim()) {
      filters[key] = value.trim()
    }
  }

  const query: MediaListQuery = {
    ...(mediaType ? { type: mediaType } : {}),
    ...(searchTerm ? { searchTerm } : {}),
    ...filters,
    ...(page > 1 ? { page: String(page) } : {}),
  }
  const initialValues = {
    ...filters,
    ...(searchTerm ? { searchTerm } : {}),
  }
  const hasActiveQuery = Object.keys(initialValues).length > 0 || page > 1
  const mediaKind =
    mediaType === "MOVIE"
      ? "Movies"
      : mediaType === "SERIES"
        ? "TV shows"
        : "Media"
  let media: MediaItem[]
  let pagination: Pagination | undefined

  try {
    const response = await getAllMedia<MediaItem[]>(query)
    media = (response.data ?? []).filter(
      (item) => !mediaType || item.type === mediaType,
    )
    pagination = response.meta
  } catch (error) {
    const requiresSignIn = isAuthenticationError(error)
    if (!requiresSignIn) {
      console.error("Failed to load media:", error)
    }

    return (
      <section className="px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
          <p className="mt-4 rounded-xl border bg-card p-4 text-sm text-muted-foreground">
            {requiresSignIn ? (
              <>
                <Link
                  className="font-medium text-red-600 hover:underline"
                  href="/login"
                >
                  Sign in
                </Link>{" "}
                to browse {mediaKind.toLowerCase()}.
              </>
            ) : (
              `${mediaKind} could not be loaded. Please try again later.`
            )}
          </p>
        </div>
      </section>
    )
  }

  return (
    <section className="px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-red-600">
            {eyebrow}
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            {title}
          </h2>
        </div>

        <MediaSearchFilters
          key={JSON.stringify(initialValues)}
          initialValues={initialValues}
          basePath={basePath}
          mediaLabel={
            mediaType === "MOVIE"
              ? "movies"
              : mediaType === "SERIES"
                ? "series"
                : "all media"
          }
        />

        {hasActiveQuery && (
          <Link
            href={basePath}
            className="mb-6 inline-block text-sm font-medium text-foreground underline"
          >
            Clear search and filters
          </Link>
        )}

        {media.length === 0 ? (
          <p className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
            {hasActiveQuery ? (
              "No titles match the current search and filters."
            ) : (
              "No titles are available right now."
            )}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {media.map((item) => {
              const runtime = formatRuntime(item.runtime)

              return (
                <article
                  key={item.id}
                  className="group overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div
                    className="relative aspect-[16/10] bg-slate-900 bg-cover bg-center"
                    style={
                      item.poster
                        ? { backgroundImage: `url("${item.poster}")` }
                        : undefined
                    }
                    role={item.poster ? "img" : undefined}
                    aria-label={item.poster ? `${item.title} poster` : undefined}
                  >
                    {!item.poster && (
                      <div className="flex size-full items-center justify-center bg-gradient-to-br from-slate-800 via-slate-900 to-red-950">
                        <Film
                          className="size-12 text-white/40"
                          aria-hidden="true"
                        />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
                      <div className="flex flex-wrap gap-2">
                        <span className="rounded-full border border-white/20 bg-black/50 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
                          {item.type}
                        </span>
                        {item.isPremium && (
                          <span className="rounded-full bg-red-600 px-2.5 py-1 text-xs font-semibold text-white">
                            Premium
                          </span>
                        )}
                      </div>
                      {item.averageRating > 0 && (
                        <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-white">
                          <Star
                            className="size-4 fill-yellow-400 text-yellow-400"
                            aria-hidden="true"
                          />
                          {item.averageRating.toFixed(1)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3 p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                      <h3 className="text-lg font-semibold leading-tight">
                        {item.title}
                      </h3>
                      {item.releaseYear && (
                        <span className="text-sm text-muted-foreground">
                          {item.releaseYear}
                        </span>
                      )}
                    </div>

                    <p className="line-clamp-3 min-h-[4.5rem] text-sm leading-6 text-muted-foreground">
                      {item.synopsis}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
                      {runtime && (
                        <span className="inline-flex items-center gap-1.5">
                          <Clock3 className="size-3.5" aria-hidden="true" />
                          {runtime}
                        </span>
                      )}
                      {item.reviewCount > 0 && (
                        <span>
                          {item.reviewCount}{" "}
                          {item.reviewCount === 1 ? "review" : "reviews"}
                        </span>
                      )}
                    </div>

                    {item.genres.length > 0 && (
                      <div className="flex flex-wrap gap-2 border-t pt-3">
                        {item.genres.map((genre) => (
                          <span
                            key={genre.id}
                            className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground"
                          >
                            {genre.name}
                          </span>
                        ))}
                      </div>
                    )}

                    <Button
                      className="w-full"
                      nativeButton={false}
                      render={<Link href={`/media/${encodeURIComponent(item.id)}`} />}
                    >
                      See details
                    </Button>
                  </div>
                </article>
              )
            })}
          </div>
        )}

        {pagination && pagination.totalPages > 0 && (
          <nav
            aria-label="Media pagination"
            className="mt-8 flex flex-wrap items-center justify-between gap-3"
          >
            <p className="text-sm text-muted-foreground">
              Page {pagination.page} of {pagination.totalPages} (
              {pagination.total} titles)
            </p>
            <div className="flex gap-2">
              {pagination.page > 1 && (
                <Button
                  nativeButton={false}
                  variant="outline"
                  render={
                    <Link
                      href={buildPageHref(basePath, query, pagination.page - 1)}
                      aria-label="Previous page"
                    />
                  }
                >
                  Previous
                </Button>
              )}
              {pagination.page < pagination.totalPages && (
                <Button
                  nativeButton={false}
                  variant="outline"
                  render={
                    <Link
                      href={buildPageHref(basePath, query, pagination.page + 1)}
                      aria-label="Next page"
                    />
                  }
                >
                  Next
                </Button>
              )}
            </div>
          </nav>
        )}
      </div>
    </section>
  )
}

const buildPageHref = (
  basePath: string,
  query: MediaListQuery,
  page: number,
): string => {
  const params = new URLSearchParams()

  for (const [key, value] of Object.entries(query)) {
    if (value && key !== "type") {
      params.set(key, value)
    }
  }

  params.set("page", String(page))
  return `${basePath}?${params.toString()}`
}