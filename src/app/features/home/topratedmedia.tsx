import { Film, Star } from "lucide-react"
import Link from "next/link"

import { isAuthenticationError } from "@/lib/axios/httpClient"
import { getAllMedia } from "@/services/media.services"

type TopRatedMediaItem = {
  id: string
  title: string
  poster: string | null
  releaseYear: number | null
  type: string
  averageRating: number
  createdAt: string
  reviews?: {
    createdAt?: string | null
  }[]
}

const MINIMUM_RATING = 8
const DISPLAY_LIMIT = 6
const FETCH_LIMIT = "100"
const PAGE_BATCH_SIZE = 5

const ONE_WEEK_IN_MILLISECONDS = 7 * 24 * 60 * 60 * 1000

const getAllMediaPages = async (): Promise<TopRatedMediaItem[]> => {
  const query = { limit: FETCH_LIMIT, sort: "highest-rated" }
  const firstPage = await getAllMedia<TopRatedMediaItem[]>({
    ...query,
    page: "1",
  })
  const totalPages = firstPage.meta?.totalPages ?? 1
  const media = [...(firstPage.data ?? [])]

  for (let startPage = 2; startPage <= totalPages; startPage += PAGE_BATCH_SIZE) {
    const pageNumbers = Array.from(
      { length: Math.min(PAGE_BATCH_SIZE, totalPages - startPage + 1) },
      (_, index) => startPage + index,
    )
    const pages = await Promise.all(
      pageNumbers.map((page) =>
        getAllMedia<TopRatedMediaItem[]>({
          ...query,
          page: String(page),
        }),
      ),
    )
    media.push(...pages.flatMap((page) => page.data ?? []))
  }

  return media
}

export default async function TopRatedMedia() {
  let media: (TopRatedMediaItem & {
    weeklyRatingCount: number
  })[]

  try {
    const allMedia = await getAllMediaPages()
    const now = new Date()
    const oneWeekAgo = now.getTime() - ONE_WEEK_IN_MILLISECONDS

    media = allMedia
      .flatMap((item) => {
        const mediaCreatedAt = new Date(item.createdAt).getTime()
        if (
          !Number.isFinite(mediaCreatedAt) ||
          mediaCreatedAt < oneWeekAgo ||
          mediaCreatedAt > now.getTime() ||
          item.averageRating <= MINIMUM_RATING
        ) {
          return []
        }

        const weeklyReviews = (item.reviews ?? []).filter((review) => {
          if (!review.createdAt) return false

          const createdAt = new Date(review.createdAt).getTime()
          return (
            Number.isFinite(createdAt) &&
            createdAt >= oneWeekAgo &&
            createdAt <= now.getTime()
          )
        })

        if (weeklyReviews.length === 0) return []

        return [{ ...item, weeklyRatingCount: weeklyReviews.length }]
      })
      .sort(
        (first, second) =>
          second.averageRating - first.averageRating ||
          second.weeklyRatingCount - first.weeklyRatingCount,
      )
      .slice(0, DISPLAY_LIMIT)
  } catch (error) {
    const requiresSignIn = isAuthenticationError(error)
    if (!requiresSignIn) {
      console.error("Failed to load top-rated media this week:", error)
    }

    return (
      <section className="px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-2xl font-bold tracking-tight">
            Top rated in the last 7 days
          </h2>
          <p className="mt-4 rounded-xl border bg-card p-4 text-sm text-muted-foreground">
            {requiresSignIn ? (
              <>
                <Link
                  className="font-medium text-red-600 hover:underline"
                  href="/login"
                >
                  Sign in
                </Link>{" "}
                to view top-rated titles.
              </>
            ) : (
              "Top-rated titles from the last 7 days could not be loaded. Please try again later."
            )}
          </p>
        </div>
      </section>
    )
  }

  return (
    <section className="px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-red-600">
            Added and reviewed in the last 7 days · rated above 8
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Top rated in the last 7 days
          </h2>
        </div>

        {media.length === 0 ? (
          <p className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
            No titles rated above 8 were added and reviewed in the last 7 days.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {media.map((item) => (
              <article
                key={item.id}
                className="group overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <Link
                  href={`/media/${encodeURIComponent(item.id)}`}
                  className="block"
                >
                  <div
                    className="relative aspect-[2/3] bg-slate-900 bg-cover bg-center"
                    style={
                      item.poster
                        ? { backgroundImage: `url("${item.poster}")` }
                        : undefined
                    }
                    role={item.poster ? "img" : undefined}
                    aria-label={
                      item.poster ? `${item.title} poster` : undefined
                    }
                  >
                    {!item.poster && (
                      <div className="flex size-full items-center justify-center bg-gradient-to-br from-slate-800 via-slate-900 to-red-950">
                        <Film
                          className="size-10 text-white/40"
                          aria-hidden="true"
                        />
                      </div>
                    )}
                    <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/70 px-2 py-1 text-xs font-semibold text-white">
                      <Star
                        className="size-3 fill-yellow-400 text-yellow-400"
                        aria-hidden="true"
                      />
                      {item.averageRating.toFixed(1)}/10
                    </span>
                  </div>
                  <div className="space-y-1 p-3">
                    <h3 className="line-clamp-2 text-sm font-semibold">
                      {item.title}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {[item.type, item.releaseYear].filter(Boolean).join(" · ")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {item.weeklyRatingCount}{" "}
                      {item.weeklyRatingCount === 1
                        ? "review in the last 7 days"
                        : "reviews in the last 7 days"}
                    </p>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}