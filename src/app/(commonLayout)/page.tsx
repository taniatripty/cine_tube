import { Suspense } from "react";

import AboutUs from "../features/home/AboutUs";
import Banner from "../features/home/Banner";
import FAQ from "../features/home/FAQ";
import Media from "../features/home/media";
import NewAddedMedia from "../features/home/newAddedmedia";
import PopularSeries from "../features/home/popularSeries";
import SubscriptionPlan from "../features/home/subscriptionPlan";
import TopRatedMedia from "../features/home/topratedmedia";

type HomeProps = {
  searchParams: Promise<{
    [key: string]: string | string[] | undefined
  }>
}

export default function Home({ searchParams }: HomeProps) {
  return (
    <div>
      <Banner></Banner>
      <Suspense
        fallback={
          <section className="px-4 py-10 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
              <h2 className="text-2xl font-bold tracking-tight">
                Top rated this week
              </h2>
              <p className="mt-4 text-sm text-muted-foreground">
                Loading top-rated titles this week...
              </p>
            </div>
          </section>
        }
      >
        <TopRatedMedia />
      </Suspense>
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
      <Suspense
        fallback={
          <section className="px-4 py-10 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
              <h2 className="text-2xl font-bold tracking-tight">
                Newly added
              </h2>
              <p className="mt-4 text-sm text-muted-foreground">
                Loading newly added titles...
              </p>
            </div>
          </section>
        }
      >
        <NewAddedMedia />
      </Suspense>
      <Suspense
        fallback={
          <section className="px-4 py-12 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
              <h2 className="text-2xl font-bold tracking-tight">
                Explore titles
              </h2>
              <p className="mt-4 text-sm text-muted-foreground">
                Loading titles...
              </p>
            </div>
          </section>
        }
      >
        <Media searchParams={searchParams} />
      </Suspense>
      <AboutUs></AboutUs>
      <SubscriptionPlan></SubscriptionPlan>
      <FAQ></FAQ>
    </div>
  );
}
