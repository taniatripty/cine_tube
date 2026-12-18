import { Suspense } from "react"

import TopRatedMedia from "../../features/home/topratedmedia"

export default function TopRatedPage() {
  return (
    <>
      <h1 className="sr-only">Top rated titles</h1>
      <Suspense
        fallback={
          <section className="px-4 py-10 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
              <h2 className="text-2xl font-bold tracking-tight">Top Rated</h2>
              <p className="mt-4 text-sm text-muted-foreground">
                Loading top-rated titles...
              </p>
            </div>
          </section>
        }
      >
        <TopRatedMedia />
      </Suspense>
    </>
  )
}
