import FollowTailAiAnswer from "@/components/follow-tail/examples/ai-answer";
import FollowTailBuildLog from "@/components/follow-tail/examples/build-log";
import FollowTailChat from "@/components/follow-tail/examples/chat";
import FollowTailDemo from "@/components/follow-tail/examples/demo";
import FollowTailPreview from "@/components/follow-tail/examples/preview";
import { type Scenario, ScenarioGrid } from "../scenario-grid";

// The same files the docs page shows, at the top and under "Real-world examples".
const SCENARIOS: Scenario[] = [
  {
    title: "Agent run",
    what: "Text, steps and code. A step fails on the way, and the pill says so.",
    Example: FollowTailPreview,
  },
  {
    title: "Build log",
    what: "Prints fast and keeps the newest 100 lines. The pill says when there was a warning. The header says whether it's following.",
    Example: FollowTailBuildLog,
  },
  {
    title: "Chat",
    what: "Sending goes to the end. A line marks the first new message, and “typing” doesn't count.",
    Example: FollowTailChat,
  },
  {
    title: "AI answer",
    what: "One row that grows word by word. It stops once the answer fills the box, so people can read from the start.",
    Example: FollowTailAiAnswer,
  },
];

/** Development-only page that shows every kind of follow-tail scroller. */
export default function FollowTailLabPage() {
  return (
    <>
      <FollowTailDemo />
      <ScenarioGrid scenarios={SCENARIOS} />
    </>
  );
}
