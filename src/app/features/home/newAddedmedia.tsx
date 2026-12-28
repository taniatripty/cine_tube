import { Film, Star } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { isAuthenticationError } from "@/lib/axios/httpClient"
import { getAllMedia } from "@/services/media.services"

type NewMediaGenre = {
  id: string
  name: string
}

type NewMediaItem = {
  id: string
  title: string
  synopsis: string
  poster: string | null
  releaseYear: number | null
  type: string
  runtime: number | null
  isPremium: boolean
  averageRating: number
  ratingCount: number
  createdAt: string
  genres: NewMediaGenre[]
}

const FETCH_LIMIT = 100
const DISPLAY_LIMIT = 6

const formatRuntime = (runtime: number | null): string | null => {
  if (runtime === null || runtime <= 0) return null

  const hours = Math.floor(runtime / 60)
  const minutes = runtime % 60

  if (hours === 0) return `${minutes}m`
  return minutes === 0 ? `${hours}h` : `${hours}h ${minutes}m`
}

export default async function NewAddedMedia() {
  let media: NewMediaItem[]

  try {
    const response = await getAllMedia<NewMediaItem[]>({
      limit: String(FETCH_LIMIT),
    })
    media = (response.data ?? [])
      .sort(
        (first, second) =>
          new Date(second.createdAt).getTime() -
          new Date(first.createdAt).getTime(),
      )
      .slice(0, DISPLAY_LIMIT)
  } catch (error) {
    const requiresSignIn = isAuthenticationError(error)
    if (!requiresSignIn) {
      console.error("Failed to load newly added media:", error)
    }

    return (
      <section className="px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-2xl font-bold tracking-tight">Newly added</h2>
          <p className="mt-4 rounded-xl border bg-card p-4 text-sm text-muted-foreground">
            {requiresSignIn ? (
              <>
                <Link
                  className="font-medium text-red-600 hover:underline"
                  href="/login"
                >
                  Sign in
                </Link>{" "}
                to browse newly added titles.
              </>
            ) : (
              "Newly added titles could not be loaded. Please try again later."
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
            Fresh additions
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Newly added
          </h2>
        </div>

        {media.length === 0 ? (
          <p className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
            No titles have been added yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {media.map((item) => {
              const runtime = formatRuntime(item.runtime)

              return (
                <article
                  key={item.id}
                  className="group overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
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
                    {item.averageRating > 0 && (
                      <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/70 px-2 py-1 text-xs font-semibold text-white">
                        <Star
                          className="size-3 fill-yellow-400 text-yellow-400"
                          aria-hidden="true"
                        />
                        {item.averageRating.toFixed(1)}/10
                      </span>
                    )}
                  </div>
                  <div className="space-y-3 p-3">
                    <div className="space-y-1">
                      <h3 className="line-clamp-2 text-sm font-semibold">
                        {item.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                        <span>{item.type}</span>
                        {item.releaseYear && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{item.releaseYear}</span>
                          </>
                        )}
                        {item.isPremium && (
                          <span className="rounded-full bg-red-600 px-2 py-0.5 font-semibold text-white">
                            Premium
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="line-clamp-3 min-h-[3.75rem] text-xs leading-5 text-muted-foreground">
                      {item.synopsis}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      {runtime && <span>{runtime}</span>}
                      <span>
                        {item.ratingCount}{" "}
                        {item.ratingCount === 1 ? "rating" : "ratings"}
                      </span>
                    </div>

                    {item.genres.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {item.genres.map((genre) => (
                          <span
                            key={genre.id}
                            className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
                          >
                            {genre.name}
                          </span>
                        ))}
                      </div>
                    )}

                    <Button
                      className="w-full"
                      size="sm"
                      nativeButton={false}
                      render={
                        <Link
                          href={`/media/${encodeURIComponent(item.id)}`}
                        />
                      }
                    >
                      Details
                    </Button>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}