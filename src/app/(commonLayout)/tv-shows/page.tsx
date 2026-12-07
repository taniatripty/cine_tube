import { Suspense } from "react"

import Media from "../../features/home/media"

type TvShowsPageProps = {
  searchParams: Promise<{
    [key: string]: string | string[] | undefined
  }>
}

export default function TvShowsPage({ searchParams }: TvShowsPageProps) {
  return (
    <Suspense
      fallback={
        <section className="px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <h1 className="text-2xl font-bold tracking-tight">TV Shows</h1>
            <p className="mt-4 text-sm text-muted-foreground">
              Loading TV shows...
            </p>
          </div>
        </section>
      }
    >
      <Media
        searchParams={searchParams}
        mediaType="SERIES"
        basePath="/tv-shows"
        title="TV Shows"
        eyebrow="Find your next series"
      />
    </Suspense>
  )
}