import { cn } from "@/lib/utils";

/** A round picture with someone's first letters. */
export function ExamplePerson({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const letters = name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2);
  return (
    <span
      role="img"
      aria-label={name}
      className={cn(
        "grid size-7 shrink-0 place-items-center rounded-full bg-butterui-primary/25 font-semibold text-[11px] text-butterui-foreground",
        className,
      )}
    >
      {letters}
    </span>
  );
}
