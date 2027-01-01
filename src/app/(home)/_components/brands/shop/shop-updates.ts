import type { ChangelogEntry } from "@/components/changelog-widget/changelog-widget";

/** What the shop's software can do since last time, newest first. */
export const SHOP_UPDATES: ChangelogEntry[] = [
  {
    id: "subscriptions",
    date: "2026-12-29",
    title: "Sell coffee every month",
    body: "Turn any product into a subscription. Customers choose how often it comes, and can skip a month.",
  },
  {
    id: "gift-notes",
    date: "2026-12-18",
    title: "Gift notes",
    body: "Customers can add a few words, and they print on the packing slip.",
  },
  {
    id: "stock",
    date: "2026-12-04",
    title: "A warning before you run out",
    body: "Choose a number for each product. You get a message when fewer bags are left.",
  },
];
