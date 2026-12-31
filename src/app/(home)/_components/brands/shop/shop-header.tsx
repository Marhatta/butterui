import { AsyncButton } from "@/components/async-button/async-button";
import { NotificationInbox } from "@/components/notification-inbox/notification-inbox";
import styles from "./shop.module.css";
import type { ShopState } from "./use-shop";

/** What people are editing, whether it's live, and the bell and Publish button. */
export function ShopHeader({ shop }: { shop: ShopState }) {
  const { inbox } = shop;

  return (
    <div className={styles.header}>
      <p className={styles.title}>Edit product</p>
      <p className={styles.state} data-live={shop.live || undefined}>
        {shop.live ? "Live" : "Draft"}
      </p>
      <button
        type="button"
        className={styles.tour}
        onClick={() => shop.setTouring(true)}
      >
        {/* Only "Tour" on a phone, where the bar is short. */}
        <span>Take a </span>tour
      </button>
      <NotificationInbox
        notifications={inbox.notifications}
        onReadChange={inbox.setRead}
        onRemovedChange={inbox.setRemoved}
      />
      <AsyncButton
        data-tour="publish"
        status={shop.publishing}
        onClick={shop.publish}
        pendingLabel="Publishing"
        successLabel="Published"
      >
        Publish
      </AsyncButton>
    </div>
  );
}
