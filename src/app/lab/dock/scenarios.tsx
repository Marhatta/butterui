import DockAdminSidebar from "@/components/dock/examples/admin-sidebar";
import DockAppLauncher from "@/components/dock/examples/app-launcher";
import DockPortfolio from "@/components/dock/examples/portfolio";
import DockVideoCall from "@/components/dock/examples/video-call";
import type { Scenario } from "../scenario-grid";

// The same files the docs page shows under "Real-world examples".
export const SCENARIOS: Scenario[] = [
  {
    title: "App launcher on a web desktop",
    what: "Buttons, active bars for open apps, a badge on Mail until it is opened, and a separator before Settings.",
    Example: DockAppLauncher,
  },
  {
    title: "Admin sidebar",
    what: "A column on the left: links, the current page marked, a red count badge and a gold one made with DockBadge.",
    Example: DockAdminSidebar,
  },
  {
    title: "Video call controls",
    what: "Toggles with aria-pressed, icons that change, small growth, and a red leave button.",
    Example: DockVideoCall,
  },
  {
    title: "Portfolio menu",
    what: "Only links, with only the required props.",
    Example: DockPortfolio,
  },
];
