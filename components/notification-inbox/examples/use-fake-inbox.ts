import { useState } from "react";
import type { InboxNotification } from "@/components/notification-inbox/notification-inbox";

type Saved = InboxNotification & { removed?: boolean };

/** Keeps the list in the page. Your app saves each change on its server too. */
export function useFakeInbox(start: () => InboxNotification[]) {
  const [saved, setSaved] = useState<Saved[]>(start);

  const change = (ids: string[], update: Partial<Saved>) =>
    setSaved((all) =>
      all.map((one) => (ids.includes(one.id) ? { ...one, ...update } : one)),
    );

  return {
    notifications: saved.filter(({ removed }) => !removed),
    setRead: (ids: string[], read: boolean) => change(ids, { read }),
    setRemoved: (ids: string[], removed: boolean) => change(ids, { removed }),
    change,
    add: (one: InboxNotification) => setSaved((all) => [one, ...all]),
    addOlder: (older: InboxNotification[]) =>
      setSaved((all) => [...all, ...older]),
  };
}
