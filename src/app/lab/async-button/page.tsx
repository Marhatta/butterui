import { notFound } from "next/navigation";
import AsyncButtonDemo from "@/components/async-button/examples/demo";
import { ScenarioGrid } from "../scenario-grid";
import { SCENARIOS } from "./scenarios";

/** Development-only page that shows every async button state. */
export default function AsyncButtonLabPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <>
      <AsyncButtonDemo />
      <ScenarioGrid scenarios={SCENARIOS} />
    </>
  );
}
