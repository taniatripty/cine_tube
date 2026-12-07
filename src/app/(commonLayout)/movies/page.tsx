import { Suspense } from "react"

import Media from "../../features/home/media"

type MoviesPageProps = {
  searchParams: Promise<{
    [key: string]: string | string[] | undefined
  }>
}

export default function MoviesPage({ searchParams }: MoviesPageProps) {
  return (
    <Suspense
      fallback={
        <section className="px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <h1 className="text-2xl font-bold tracking-tight">Movies</h1>
            <p className="mt-4 text-sm text-muted-foreground">
              Loading movies...
            </p>
          </div>
        </section>
      }
    >
      <Media
        searchParams={searchParams}
        mediaType="MOVIE"
        basePath="/movies"
        title="Movies"
        eyebrow="Watch something great"
      />
    </Suspense>
  )
}