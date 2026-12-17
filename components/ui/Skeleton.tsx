export interface SkeletonProps {
  count?: number;
}

export function Skeleton({ count = 6 }: SkeletonProps) {
  return (
    <div
      role="status"
      aria-label="Loading catalog"
      aria-busy="true"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="border border-kino-border bg-kino-surface flex flex-col"
        >
          <div className="aspect-[4/3] w-full kino-skeleton-shimmer border-b border-kino-border" />
          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="h-3 w-24 kino-skeleton-shimmer" />
              <div className="h-3 w-10 kino-skeleton-shimmer" />
            </div>
            <div className="h-5 w-3/4 kino-skeleton-shimmer" />
            <div className="h-4 w-1/2 kino-skeleton-shimmer" />
            <div className="pt-2">
              <div className="h-11 w-full kino-skeleton-shimmer" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
