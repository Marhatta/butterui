import GhostFieldDemo from "@/components/ghost-field/examples/demo";
import { ScenarioGrid } from "../scenario-grid";
import { SCENARIOS } from "./scenarios";

/** Development-only page that shows every kind of ghost field. */
export default function GhostFieldLabPage() {
  return (
    <>
      <GhostFieldDemo />
      <ScenarioGrid scenarios={SCENARIOS} />
    </>
  );
}
