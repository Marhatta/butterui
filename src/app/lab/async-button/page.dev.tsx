import AsyncButtonCheckout from "@/components/async-button/examples/checkout";
import AsyncButtonCopyLink from "@/components/async-button/examples/copy-link";
import AsyncButtonDeleteProject from "@/components/async-button/examples/delete-project";
import AsyncButtonDemo from "@/components/async-button/examples/demo";
import AsyncButtonFollow from "@/components/async-button/examples/follow";
import { type Scenario, ScenarioGrid } from "../scenario-grid";

// The same files the docs page shows under "Real-world examples".
const SCENARIOS: Scenario[] = [
  {
    title: "Paying at checkout",
    what: "Every label: Paying\u2026, Paid, and a declined card that says what to do. A real submit button in a form.",
    Example: AsyncButtonCheckout,
  },
  {
    title: "Following someone",
    what: "The fewest props: children and status. The spinner and tick show alone, and screen readers still hear them.",
    Example: AsyncButtonFollow,
  },
  {
    title: "Copying an invite link",
    what: "Work this fast never shows a spinner. People only see Copied.",
    Example: AsyncButtonCopyLink,
  },
  {
    title: "Deleting a project",
    what: "Blocked with aria-disabled until the name is typed, so keyboard users can still reach it.",
    Example: AsyncButtonDeleteProject,
  },
];

/** Development-only page that shows every async button state. */
export default function AsyncButtonLabPage() {
  return (
    <>
      <AsyncButtonDemo />
      <ScenarioGrid scenarios={SCENARIOS} />
    </>
  );
}
