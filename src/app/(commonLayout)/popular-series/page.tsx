import { Suspense } from "react"

import PopularSeries from "../../features/home/popularSeries"

export default function PopularSeriesPage() {
  return (
    <>
      <h1 className="sr-only">Popular Series</h1>
      <Suspense
        fallback={
          <section className="px-4 py-10 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
              <h2 className="text-2xl font-bold tracking-tight">
                Popular series
              </h2>
              <p className="mt-4 text-sm text-muted-foreground">
                Loading popular series...
              </p>
            </div>
          </section>
        }
      >
        <PopularSeries />
      </Suspense>
    </>
  )
}
