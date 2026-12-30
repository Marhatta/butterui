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
      <NotificationInbox
        notifications={inbox.notifications}
        onReadChange={inbox.setRead}
        onRemovedChange={inbox.setRemoved}
      />
      <AsyncButton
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
