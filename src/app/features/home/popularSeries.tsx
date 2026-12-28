import { Film, Star } from "lucide-react"
import Link from "next/link"

import { isAuthenticationError } from "@/lib/axios/httpClient"
import { getAllMedia } from "@/services/media.services"

type PopularSeriesItem = {
  id: string
  title: string
  poster: string | null
  releaseYear: number | null
  type: string
  averageRating: number
  ratingCount: number
}

const MINIMUM_RATING = 7
const DISPLAY_LIMIT = 6

export default async function PopularSeries() {
  let series: PopularSeriesItem[]

  try {
    const response = await getAllMedia<PopularSeriesItem[]>({
      type: "SERIES",
      sort: "highest-rated",
      limit: "100",
    })
    series = (response.data ?? [])
      .filter(
        (item) => item.type === "SERIES" && item.averageRating > MINIMUM_RATING,
      )
      .slice(0, DISPLAY_LIMIT)
  } catch (error) {
    const requiresSignIn = isAuthenticationError(error)
    if (!requiresSignIn) {
      console.error("Failed to load popular series:", error)
    }

    return (
      <section className="px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-2xl font-bold tracking-tight">Popular series</h2>
          <p className="mt-4 rounded-xl border bg-card p-4 text-sm text-muted-foreground">
            {requiresSignIn ? (
              <>
                <Link
                  className="font-medium text-red-600 hover:underline"
                  href="/login"
                >
                  Sign in
                </Link>{" "}
                to view popular series.
              </>
            ) : (
              "Popular series could not be loaded. Please try again later."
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
            Series rated above 7
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Popular series
          </h2>
        </div>

        {series.length === 0 ? (
          <p className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
            No series have a rating above 7 yet.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {series.map((item) => (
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
                      {item.releaseYear ?? "Series"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {item.ratingCount}{" "}
                      {item.ratingCount === 1 ? "rating" : "ratings"}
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