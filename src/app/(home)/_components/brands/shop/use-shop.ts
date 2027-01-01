import { useState } from "react";
import type { AsyncButtonStatus } from "@/components/async-button/async-button";
import type { AutosaveStatus } from "@/components/autosave-field/autosave-field";
import { useFakeInbox } from "@/components/notification-inbox/examples/parts/use-fake-inbox";
import type { Task } from "@/components/task-tray/task-tray";
import { COFFEE, type Coffee, PHOTOS } from "./shop-data";
import { shopNews } from "./shop-news";
import { SHOP_UPDATES } from "./shop-updates";

export type ShopState = ReturnType<typeof useShop>;

/**
 * Everything people can change in the shop. The app is drawn once for each
 * brand, and all of them share this, so a change stays when the brand changes.
 * There is no server, so saving and publishing are only a short wait.
 */
export function useShop() {
  const [page, setPage] = useState("Products");
  const [coffee, setCoffee] = useState(COFFEE);
  const [saving, setSaving] = useState<AutosaveStatus>("idle");
  const [publishing, setPublishing] = useState<AsyncButtonStatus>("idle");
  const [live, setLive] = useState(false);
  const [photos, setPhotos] = useState(PHOTOS);
  const [trayOpen, setTrayOpen] = useState(true);
  const inbox = useFakeInbox(shopNews);
  const [lastSeenUpdate, setLastSeenUpdate] = useState(SHOP_UPDATES[1]?.id);
  const [touring, setTouring] = useState(false);
  const [tourStep, setTourStep] = useState<string>();

  return {
    page,
    setPage,
    coffee,
    /** The shop page beside the editor shows each change at once. */
    edit: (change: Partial<Coffee>) => {
      setCoffee((now) => ({ ...now, ...change }));
      setLive(false);
    },
    saving,
    save: () => {
      setSaving("pending");
      setTimeout(() => setSaving("success"), 700);
    },
    live,
    publishing,
    publish: () => {
      setPublishing("pending");
      setTimeout(() => {
        setPublishing("success");
        setLive(true);
      }, 1300);
      setTimeout(() => setPublishing("idle"), 3300);
    },
    photos,
    changePhoto: (id: string, status: Task["status"]) =>
      setPhotos((all) =>
        all.map((photo) => (photo.id === id ? { ...photo, status } : photo)),
      ),
    trayOpen,
    setTrayOpen,
    inbox,
    lastSeenUpdate,
    setLastSeenUpdate,
    touring,
    setTouring: (open: boolean) => {
      // Starts over each time.
      if (open) setTourStep(undefined);
      setTouring(open);
    },
    tourStep,
    setTourStep,
  };
}
