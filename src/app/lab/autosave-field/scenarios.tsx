import AutosaveFieldDocumentTitle from "@/components/autosave-field/examples/document-title";
import AutosaveFieldFlaky from "@/components/autosave-field/examples/flaky-network";
import AutosaveFieldProfile from "@/components/autosave-field/examples/profile-settings";
import type { Scenario } from "../scenario-grid";

// The same files the docs page shows under "Real-world examples".
export const SCENARIOS: Scenario[] = [
  {
    title: "Profile settings",
    what: "Three fields that each save on their own: a longer pause and a length limit on the bio, your own help text, and a failed save that says why.",
    Example: AutosaveFieldProfile,
  },
  {
    title: "A document title",
    what: "The fewest props: a label, the status and onSave.",
    Example: AutosaveFieldDocumentTitle,
  },
  {
    title: "Notes on a bad connection",
    what: "Every second save fails, with its own error text and Retry. Nothing typed is lost.",
    Example: AutosaveFieldFlaky,
  },
];
