import GhostFieldEmailAddress from "@/components/ghost-field/examples/email-address";
import GhostFieldSupportReply from "@/components/ghost-field/examples/support-reply";
import type { Scenario } from "../scenario-grid";

// The same files the docs page shows under "Real-world examples".
export const SCENARIOS: Scenario[] = [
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
