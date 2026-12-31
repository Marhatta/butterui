import GhostFieldDemo from "@/components/ghost-field/examples/demo";
import GhostFieldEmailAddress from "@/components/ghost-field/examples/email-address";
import GhostFieldSupportReply from "@/components/ghost-field/examples/support-reply";
import { type Scenario, ScenarioGrid } from "../scenario-grid";

// The same files the docs page shows under "Real-world examples".
const SCENARIOS: Scenario[] = [
  {
    title: "Support reply",
    what: "Every prop: ready-made replies, a length limit, a count of accepted suggestions, and Escape turns them off for this reply.",
    Example: GhostFieldSupportReply,
  },
  {
    title: "Email address",
    what: "The fewest props: a label, the text and a suggestion for the domain.",
    Example: GhostFieldEmailAddress,
  },
];

/** Development-only page that shows every kind of ghost field. */
export default function GhostFieldLabPage() {
  return (
    <>
      <GhostFieldDemo />
      <ScenarioGrid scenarios={SCENARIOS} />
    </>
  );
}
