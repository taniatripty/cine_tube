import { Suspense } from "react"

import NewAddedMedia from "../../features/home/newAddedmedia"

export default function NewlyAddedPage() {
  return (
    <>
      <h1 className="sr-only">Newly added titles</h1>
      <Suspense
        fallback={
          <section className="px-4 py-10 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
              <h2 className="text-2xl font-bold tracking-tight">Newly added</h2>
              <p className="mt-4 text-sm text-muted-foreground">
                Loading newly added titles...
              </p>
            </div>
          </section>
        }
      >
        <NewAddedMedia />
      </Suspense>
    </>
  )
}
