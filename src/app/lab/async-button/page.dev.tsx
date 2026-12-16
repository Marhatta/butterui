import AsyncButtonDemo from "@/components/async-button/examples/demo";
import { ScenarioGrid } from "../scenario-grid";
import { SCENARIOS } from "./scenarios";

/** Development-only page that shows every async button state. */
export default function AsyncButtonLabPage() {
  return (
    <>
      <AsyncButtonDemo />
      <ScenarioGrid scenarios={SCENARIOS} />
    </>
  );
}
