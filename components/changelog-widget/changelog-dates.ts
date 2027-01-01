// An entry has the same date for everyone, so its day is always read in UTC. In
// local time, "2026-12-16" would be the 15th in New York, and an entry could
// say "Dec 31" under "January 2027".
const SAME_EVERYWHERE = "UTC";

/** The date for people to read, and the machine-readable one for `<time>`. */
export function formatEntryDate(value: Date | string | number) {
  const date = new Date(value);
  // A bad date from your server shows nothing, instead of breaking the page.
  if (Number.isNaN(date.getTime())) return { text: "", dateTime: undefined };

  return {
    text: new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeZone: SAME_EVERYWHERE,
    }).format(date),
    dateTime: date.toISOString().slice(0, 10),
  };
}

/** Such as "December 2026". Empty for a date that can't be read. */
export function formatMonth(value: Date | string | number) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(undefined, {
    month: "long",
    year: "numeric",
    timeZone: SAME_EVERYWHERE,
  }).format(date);
}
