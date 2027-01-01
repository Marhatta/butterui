const ROWS = ["w-1/2", "w-2/3", "w-2/5"];

/** Gray shapes in place of the entries, while they first load. */
export function ChangelogSkeleton() {
  return (
    <div role="status" className="min-h-0 flex-auto overflow-hidden py-2">
      <span className="sr-only">Loading updates</span>
      {ROWS.map((width) => (
        <div
          key={width}
          className="flex animate-pulse flex-col gap-2 px-4 py-3 motion-reduce:animate-none"
        >
          <div className="h-3 w-20 rounded bg-butterui-raised" />
          <div className={`h-3.5 rounded bg-butterui-raised ${width}`} />
          <div className="h-3 w-full rounded bg-butterui-raised" />
        </div>
      ))}
    </div>
  );
}
