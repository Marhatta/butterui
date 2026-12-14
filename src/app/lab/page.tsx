import { notFound } from "next/navigation";
import AsyncButtonDemo from "@/components/async-button/examples/demo";

/** Development-only page that shows every component state. */
export default function LabPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return <AsyncButtonDemo />;
}
