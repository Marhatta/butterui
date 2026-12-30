import type { Task } from "@/components/task-tray/task-tray";

export const ROASTS = ["Light", "Medium", "Dark"];
/** What each bag size costs. */
export const PRICES: Record<string, string> = {
  "250 g": "$18.00",
  "500 g": "$32.00",
  "1 kg": "$58.00",
};

export const COFFEE = {
  name: "House blend",
  description:
    "Chocolate, toasted nuts and a little orange. Good with milk, and just as good without.",
  roast: "Medium",
  size: "250 g",
};

export type Coffee = typeof COFFEE;

/** Offered as people type a new name. */
export const NAMES = [
  "House blend, extra dark",
  "Morning blend",
  "Winter blend with cocoa",
  "Decaf for late evenings",
];

export const PHOTOS: Task[] = [
  {
    id: "front",
    name: "bag-front.jpg",
    status: "pending",
    progress: 72,
    detail: "3.4 of 4.8 MB",
  },
  { id: "beans", name: "beans.jpg", status: "success", detail: "Added" },
];
