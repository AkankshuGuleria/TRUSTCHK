/** Skeleton shaped like an inner page: header, filter row and a card grid. */
export default function Loading() {
  return (
    <div className="container pb-20 pt-36 md:pt-44" role="status" aria-label="Loading">
      <div className="h-14 w-3/4 max-w-2xl animate-shimmer rounded-2xl bg-[linear-gradient(90deg,rgba(255,255,255,.04),rgba(255,255,255,.09),rgba(255,255,255,.04))] bg-[length:200%_100%]" />
      <div className="mt-5 h-5 w-1/2 max-w-md animate-shimmer rounded-xl bg-[linear-gradient(90deg,rgba(255,255,255,.04),rgba(255,255,255,.08),rgba(255,255,255,.04))] bg-[length:200%_100%]" />
      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-56 animate-shimmer rounded-3xl bg-[linear-gradient(90deg,rgba(255,255,255,.03),rgba(255,255,255,.07),rgba(255,255,255,.03))] bg-[length:200%_100%]" />
        ))}
      </div>
      <span className="sr-only">Loading</span>
    </div>
  );
}
