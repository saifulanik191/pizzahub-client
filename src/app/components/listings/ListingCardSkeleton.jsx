// Loading skeleton that mirrors the public ListingCard layout.
// Used by the homepage, listing details and Browse Listings route.

export function ListingCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white"
    >
      <div className="aspect-[4/3] w-full animate-pulse bg-paper-deep" />

      <div className="flex flex-1 flex-col p-5">
        <div className="h-5 w-3/4 animate-pulse rounded-full bg-paper-deep" />
        <div className="mt-2 h-5 w-1/2 animate-pulse rounded-full bg-paper-deep" />

        <div className="mt-4 space-y-2">
          <div className="h-3.5 w-full animate-pulse rounded-full bg-paper-deep" />
          <div className="h-3.5 w-5/6 animate-pulse rounded-full bg-paper-deep" />
        </div>

        <div className="mt-5 flex gap-3">
          <div className="h-4 w-20 animate-pulse rounded-full bg-paper-deep" />
          <div className="h-4 w-24 animate-pulse rounded-full bg-paper-deep" />
        </div>

        <div className="mt-5 flex items-end justify-between border-t border-line-soft pt-4">
          <div className="h-7 w-28 animate-pulse rounded-full bg-paper-deep" />
          <div className="h-6 w-16 animate-pulse rounded-full bg-paper-deep" />
        </div>

        <div className="mt-5 h-11 w-full animate-pulse rounded-full bg-paper-deep" />
      </div>
    </div>
  );
}

export default function ListingGridSkeleton({
  count = 6,
  className = "",
  gridClassName = "grid gap-6 sm:grid-cols-2 lg:grid-cols-3",
}) {
  return (
    <div
      role="status"
      aria-label="Loading listings"
      className={`${gridClassName} ${className}`}
    >
      {Array.from({ length: count }).map((_, index) => (
        <ListingCardSkeleton key={index} />
      ))}
    </div>
  );
}
