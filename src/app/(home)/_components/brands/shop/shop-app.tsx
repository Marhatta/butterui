"use client";

import {
  ChartNoAxesColumnIcon,
  CoffeeIcon,
  HouseIcon,
  ImageIcon,
  ShoppingBagIcon,
  UsersIcon,
} from "lucide-react";
import { Dock, DockItem } from "@/components/dock/dock";
import { TaskTray } from "@/components/task-tray/task-tray";
import styles from "./shop.module.css";
import { ShopEditor } from "./shop-editor";
import { ShopHeader } from "./shop-header";
import { ShopPreview } from "./shop-preview";
import { ShopTour } from "./shop-tour";
import type { ShopState } from "./use-shop";

const PAGES = [
  { name: "Home", icon: <HouseIcon /> },
  { name: "Products", icon: <CoffeeIcon /> },
  { name: "Orders", icon: <ShoppingBagIcon /> },
  { name: "Customers", icon: <UsersIcon /> },
  { name: "Reports", icon: <ChartNoAxesColumnIcon /> },
];

/** An online shop's "Edit product" page: the editor, and the shop page beside it. */
export default function ShopApp({
  shop,
  active,
}: {
  shop: ShopState;
  /** Only the brand people see shows the tour. */
  active: boolean;
}) {
  return (
    <div data-shop className={styles.app}>
      <ShopHeader shop={shop} />
      <div className={styles.body}>
        <ShopEditor shop={shop} />
        <div className={styles.preview} data-tour="preview">
          <ShopPreview coffee={shop.coffee} />
          <TaskTray
            aria-label="Photos"
            className={styles.photos}
            align="end"
            tasks={shop.photos.map((photo) => ({
              ...photo,
              icon: <ImageIcon />,
            }))}
            summary={({ pending, total }) => ({
              title: pending ? "Adding your photos" : "Photos",
              detail: `${total - pending} of ${total} added`,
            })}
            open={shop.trayOpen}
            onOpenChange={shop.setTrayOpen}
            autoCollapse={false}
            onPause={(photo) => shop.changePhoto(photo.id, "paused")}
            onResume={(photo) => shop.changePhoto(photo.id, "pending")}
          />
        </div>
      </div>
      <div className={styles.dock}>
        <Dock aria-label="Pages">
          {PAGES.map(({ name, icon }) => (
            <DockItem
              key={name}
              label={name}
              icon={icon}
              active={shop.page === name}
              onClick={() => shop.setPage(name)}
            />
          ))}
        </Dock>
      </div>
      {active && <ShopTour shop={shop} />}
    </div>
  );
}
