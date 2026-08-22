export function FeedSkeleton() {
  return (
    <div className="space-y-6" aria-hidden>
      {[0, 1].map((index) => (
        <div key={index} className="animate-pulse md:rounded-lg md:border md:border-border">
          <div className="flex items-center gap-3 px-3 py-3">
            <div className="size-10 rounded-full bg-muted" />
            <div className="h-3 w-28 rounded bg-muted" />
          </div>
          <div className="aspect-square w-full bg-muted" />
          <div className="space-y-2 px-3 py-4">
            <div className="h-3 w-24 rounded bg-muted" />
            <div className="h-3 w-3/4 rounded bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function GridSkeleton() {
  return (
    <ul className="grid animate-pulse grid-cols-3 gap-0.5 md:gap-2" aria-hidden>
      {Array.from({ length: 9 }, (_, index) => (
        <li key={index} className="aspect-square bg-muted md:rounded-md" />
      ))}
    </ul>
  );
}
