import { notFound } from "next/navigation";
import AutosaveFieldDemo from "@/components/autosave-field/examples/demo";

/** Development-only page that shows every autosave field state. */
export default function AutosaveFieldLabPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return <AutosaveFieldDemo />;
}
