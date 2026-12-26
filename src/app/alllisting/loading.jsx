// ============ LOADING STATE — Browse Listings (/alllisting) ============
// Route-level skeleton shown while the listing page is fetched.

import ListingGridSkeleton from "../components/listings/ListingCardSkeleton";

export default function MenuLoading() {
  return (
    <div className="min-h-screen bg-paper py-10 text-ink sm:py-14">
      <div className="container-page">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mx-auto h-5 w-36 animate-pulse rounded-full bg-paper-deep" />
          <div className="mx-auto mt-5 h-11 w-full max-w-xl animate-pulse rounded-full bg-paper-deep" />
          <div className="mx-auto mt-4 h-4 w-full max-w-md animate-pulse rounded-full bg-paper-deep" />
        </div>

        <div className="mt-10 h-[74px] animate-pulse rounded-3xl border border-line bg-white sm:h-[68px]" />
        <div className="mt-6 flex flex-wrap gap-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="h-10 w-24 animate-pulse rounded-full bg-paper-deep"
            />
          ))}
        </div>

        <div className="mt-8">
          <ListingGridSkeleton
            count={8}
            gridClassName="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 lg:gap-6"
          />
        </div>
      </div>
    </div>
  );
}
