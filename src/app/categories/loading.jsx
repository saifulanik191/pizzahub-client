// ============ LOADING STATE — Categories (/categories) ============

export default function CategoriesLoading() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <section className="border-b border-line/70">
        <div className="container-page py-14 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mx-auto h-5 w-36 animate-pulse rounded-full bg-paper-deep" />
            <div className="mx-auto mt-5 h-12 w-full max-w-2xl animate-pulse rounded-full bg-paper-deep" />
            <div className="mx-auto mt-4 h-4 w-full max-w-xl animate-pulse rounded-full bg-paper-deep" />
          </div>
        </div>
      </section>

      <section className="container-page py-14 sm:py-16 lg:py-20">
        <div
          role="status"
          aria-label="Loading categories"
          className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6"
        >
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              aria-hidden="true"
              className="rounded-3xl border border-line bg-white p-6 sm:p-7"
            >
              <div className="h-14 w-14 animate-pulse rounded-2xl bg-paper-deep" />
              <div className="mt-6 h-7 w-1/2 animate-pulse rounded-full bg-paper-deep" />
              <div className="mt-3 space-y-2">
                <div className="h-4 w-full animate-pulse rounded-full bg-paper-deep" />
                <div className="h-4 w-4/5 animate-pulse rounded-full bg-paper-deep" />
              </div>
              <div className="mt-5 h-3.5 w-2/5 animate-pulse rounded-full bg-paper-deep" />
              <div className="mt-7 h-10 w-full animate-pulse rounded-full bg-paper-deep" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
