import FollowTailDemo from "@/components/follow-tail/examples/demo";
import { ScenarioGrid } from "../scenario-grid";
import { SCENARIOS } from "./scenarios";

/** Development-only page that shows every kind of follow-tail scroller. */
export default function FollowTailLabPage() {
  return (
    <>
      <FollowTailDemo />
      <ScenarioGrid scenarios={SCENARIOS} />
    </>
  );
}
