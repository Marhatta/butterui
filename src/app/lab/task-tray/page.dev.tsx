import ContactImport from "@/components/task-tray/examples/contact-import";
import TaskTrayDemo from "@/components/task-tray/examples/demo";
import ImageGeneration from "@/components/task-tray/examples/image-generation";
import PhotoUploads from "@/components/task-tray/examples/photo-uploads";
import ReportExport from "@/components/task-tray/examples/report-export";
import SidebarSync from "@/components/task-tray/examples/sidebar-sync";
import VideoRendering from "@/components/task-tray/examples/video-rendering";
import { type Scenario, ScenarioGrid } from "../scenario-grid";

// The same files the docs page shows under "Real-world examples".
const SCENARIOS: Scenario[] = [
  {
    title: "Photo uploads in a gallery app",
    what: "Every prop: icons, detail, actions, all handlers, a custom summary, a shorter list, dragging when floated, and a close button once everything is done.",
    Example: PhotoUploads,
  },
  {
    title: "Exporting a report",
    what: "Only tasks. No handlers, so no buttons. The length is unknown, so the ring spins. A Download action appears when it's ready.",
    Example: ReportExport,
  },
  {
    title: "Rendering videos in an editor",
    what: "Controlled open with your own button, pause and resume, time left as detail, one job at a time, no auto collapse.",
    Example: VideoRendering,
  },
  {
    title: "Importing contacts in a CRM",
    what: "Errors with messages, Retry, Retry failed, Clear finished, Cancel all, a small list that scrolls, and align end in a right panel.",
    Example: ContactImport,
  },
  {
    title: "Generating images from prompts",
    what: "Unknown length, cancel with Undo as an action, and it stays a pill until you open it.",
    Example: ImageGeneration,
  },
  {
    title: "Syncing folders in a sidebar",
    what: "A narrow column. Only dismiss, a closed pill to start, auto collapse, and autoDismiss clears it five seconds after everything is done.",
    Example: SidebarSync,
  },
];

/** Development-only page that shows every task tray state, then real-world uses. */
export default function TaskTrayLabPage() {
  return (
    <>
      <TaskTrayDemo />
      <ScenarioGrid scenarios={SCENARIOS} />
    </>
  );
}
