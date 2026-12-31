import type { InboxNotification } from "./notification-types";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

const isSameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

/** A short time, such as "5m", "3h", "Yesterday" or "12 Dec". */
export function shortTime(date: Date, now: Date) {
  const timePassed = now.getTime() - date.getTime();

  // Also covers a server clock that runs a little ahead.
  if (timePassed < MINUTE) return "Now";
  if (timePassed < HOUR) return `${Math.floor(timePassed / MINUTE)}m`;
  if (isSameDay(date, now)) return `${Math.floor(timePassed / HOUR)}h`;

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (isSameDay(date, yesterday)) return "Yesterday";

  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: date.getFullYear() === now.getFullYear() ? undefined : "numeric",
  });
}

/** Splits the list into "Today" and "Earlier", in the order you pass it. */
export function groupByDay(notifications: InboxNotification[], now: Date) {
  const isToday = ({ date }: InboxNotification) => {
    const day = new Date(date);
    // A server clock that runs ahead can send a date in the future.
    return isSameDay(day, now) || day > now;
  };

  return [
    { title: "Today", items: notifications.filter(isToday) },
    { title: "Earlier", items: notifications.filter((item) => !isToday(item)) },
  ].filter(({ items }) => items.length > 0);
}
