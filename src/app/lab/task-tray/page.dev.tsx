import TaskTrayDemo from "@/components/task-tray/examples/demo";
import { ScenarioGrid } from "../scenario-grid";
import { SCENARIOS } from "./scenarios";

/** Development-only page that shows every task tray state, then real-world uses. */
export default function TaskTrayLabPage() {
  return (
    <>
      <TaskTrayDemo />
      <ScenarioGrid scenarios={SCENARIOS} />
    </>
  );
}
