// ============ LOADING SKELETON — Listing Details (/alllisting/[id]) ============

export default function ListingDetailsLoading() {
  return (
    <div className="min-h-screen bg-paper py-6 text-ink sm:py-8 lg:py-10">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="h-4 w-32 animate-pulse rounded-full bg-paper-deep" />

        <div
          role="status"
          aria-label="Loading listing details"
          className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14"
        >
          {/* Gallery skeleton */}
          <div className="aspect-[4/5] w-full animate-pulse rounded-[22px] bg-paper-deep sm:aspect-[5/6] lg:aspect-[4/5]" />

          {/* Info skeleton */}
          <div aria-hidden="true" className="min-w-0">
            <div className="flex gap-2">
              <div className="h-6 w-24 animate-pulse rounded-full bg-paper-deep" />
              <div className="h-6 w-20 animate-pulse rounded-full bg-paper-deep" />
            </div>

            <div className="mt-5 h-10 w-11/12 animate-pulse rounded-full bg-paper-deep" />
            <div className="mt-3 h-10 w-2/3 animate-pulse rounded-full bg-paper-deep" />
            <div className="mt-5 h-9 w-36 animate-pulse rounded-full bg-paper-deep" />

            <div className="mt-5 flex gap-4">
              <div className="h-4 w-24 animate-pulse rounded-full bg-paper-deep" />
              <div className="h-4 w-20 animate-pulse rounded-full bg-paper-deep" />
            </div>

            <div className="mt-7 border-t border-line pt-7">
              <div className="h-4 w-32 animate-pulse rounded-full bg-paper-deep" />
              <div className="mt-4 space-y-2.5">
                <div className="h-4 w-full animate-pulse rounded-full bg-paper-deep" />
                <div className="h-4 w-full animate-pulse rounded-full bg-paper-deep" />
                <div className="h-4 w-3/4 animate-pulse rounded-full bg-paper-deep" />
              </div>
            </div>

            <div className="mt-7 h-[76px] animate-pulse rounded-2xl bg-paper-deep" />
            <div className="mt-5 flex gap-3">
              <div className="h-[52px] flex-1 animate-pulse rounded-xl bg-paper-deep" />
              <div className="h-[52px] w-32 animate-pulse rounded-xl bg-paper-deep" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
