import { Film, Star } from "lucide-react"
import Link from "next/link"

import { getAllMedia } from "@/services/media.services"

type TopRatedMediaItem = {
  id: string
  title: string
  poster: string | null
  releaseYear: number | null
  type: string
  averageRating: number
  ratingCount: number
}

const MINIMUM_RATING = 8
const DISPLAY_LIMIT = 6

export default async function TopRatedMedia() {
  let media: TopRatedMediaItem[]

  try {
    const response = await getAllMedia<TopRatedMediaItem[]>({
      sort: "highest-rated",
      limit: "100",
    })
    media = (response.data ?? [])
      .filter((item) => item.averageRating >= MINIMUM_RATING)
      .slice(0, DISPLAY_LIMIT)
  } catch (error) {
    console.error("Failed to load top-rated media:", error)

    return (
      <section className="px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-2xl font-bold tracking-tight">Top rated</h2>
          <p className="mt-4 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
            Top-rated titles could not be loaded. Please try again later.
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
            Rated 8 and above
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Top rated
          </h2>
        </div>

        {media.length === 0 ? (
          <p className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
            No titles have a rating of 8 or higher yet.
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