const ROWS = ["w-3/4", "w-1/2", "w-2/3", "w-3/5"];

/** Grey shapes in place of the rows, while the list first loads. */
export function NotificationSkeleton() {
  return (
    <div role="status" className="flex-1 overflow-hidden py-2">
      <span className="sr-only">Loading notifications</span>
      {ROWS.map((width) => (
        <div
          key={width}
          className="flex animate-pulse gap-3 py-3 ps-6 pe-4 motion-reduce:animate-none"
        >
          <div className="size-8 shrink-0 rounded-full bg-butterui-raised" />
          <div className="flex flex-1 flex-col gap-2 pt-1">
            <div className={`h-3.5 rounded bg-butterui-raised ${width}`} />
            <div className="h-3 w-16 rounded bg-butterui-raised" />
          </div>
        </div>
      ))}
    </div>
  );
}
