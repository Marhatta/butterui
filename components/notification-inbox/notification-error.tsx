import { CloudOffIcon } from "lucide-react";
import { NotificationAction } from "./notification-action";
import { NotificationMessage } from "./notification-message";

export type NotificationErrorProps = {
  /** Keeps it to one line, above a list that's already there. */
  isCompact: boolean;
  onRetry?: () => void;
};

/** Says that loading the list failed. */
export function NotificationError({
  isCompact,
  onRetry,
}: NotificationErrorProps) {
  const retryButton = onRetry && (
    <NotificationAction onClick={() => onRetry()}>Retry</NotificationAction>
  );

  if (isCompact)
    return (
      <div
        role="alert"
        className="flex min-h-13 shrink-0 items-center justify-between gap-3 border-butterui-border border-b px-4 py-2 text-butterui-danger text-sm"
      >
        Couldn't load new notifications.
        {retryButton}
      </div>
    );

  return (
    <div role="alert" className="flex min-h-0 flex-1 flex-col">
      <NotificationMessage
        icon={<CloudOffIcon className="text-butterui-danger" />}
        title="Couldn't load notifications"
        detail="Check your connection, then try again."
      >
        {retryButton}
      </NotificationMessage>
    </div>
  );
}
