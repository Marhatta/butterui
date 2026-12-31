import { cn } from "@/lib/utils";
import { focusStyles, pressStyles } from "./notification-styles";

export type InboxFilter = "all" | "unread";

export type NotificationFilterProps = {
  value: InboxFilter;
  unreadCount: number;
  onChange: (value: InboxFilter) => void;
};

/** The All and Unread buttons above the list. */
export function NotificationFilter({
  value,
  unreadCount,
  onChange,
}: NotificationFilterProps) {
  const options = [
    { name: "all", label: "All" },
    {
      name: "unread",
      label: unreadCount > 0 ? `Unread ${unreadCount}` : "Unread",
    },
  ] as const;

  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset is for form fields, and these are buttons.
    <div role="group" aria-label="Show" className="flex gap-1">
      {options.map(({ name, label }) => (
        <button
          key={name}
          type="button"
          aria-pressed={value === name}
          onClick={() => onChange(name)}
          className={cn(
            "relative h-8 cursor-pointer whitespace-nowrap rounded-full px-3 font-medium text-sm tabular-nums",
            "text-butterui-muted hover:text-butterui-foreground",
            "aria-pressed:bg-butterui-raised aria-pressed:text-butterui-foreground forced-colors:aria-pressed:border",
            // Makes the tap area 44px tall.
            "after:absolute after:inset-x-0 after:-inset-y-1.5",
            pressStyles,
            focusStyles,
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
