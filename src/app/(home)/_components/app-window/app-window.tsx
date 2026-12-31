"use client";

import { sampleNotifications } from "@/components/notification-inbox/examples/parts/sample-notifications";
import { useFakeInbox } from "@/components/notification-inbox/examples/parts/use-fake-inbox";
import { NotificationInbox } from "@/components/notification-inbox/notification-inbox";
import { cn } from "@/lib/utils";
import styles from "./app.module.css";
import { AppDetails } from "./app-details";
import { AppRail } from "./app-rail";
import { AppRun } from "./app-run";
import { AppTasks } from "./app-tasks";
import { Part } from "./part";

/** One app that uses the components together, each where it belongs. */
export default function AppWindow() {
  const inbox = useFakeInbox(sampleNotifications);

  return (
    <div className={styles.app}>
      <Part name="Dock" slug="dock" align="center" className={styles.rail}>
        <AppRail />
      </Part>
      <AppTasks />
      <div className={styles.main}>
        <div className={styles.bar}>
          <p className={cn(styles.plain, "truncate font-medium")}>
            Fix the checkout test
          </p>
          <Part
            name="Notification inbox"
            slug="notification-inbox"
            align="beside"
            className="[--card:2px] [--over:2px]"
          >
            <NotificationInbox
              notifications={inbox.notifications}
              onReadChange={inbox.setRead}
              onRemovedChange={inbox.setRemoved}
            />
          </Part>
        </div>
        <div className={styles.body}>
          <AppRun />
          <AppDetails />
        </div>
      </div>
    </div>
  );
}
