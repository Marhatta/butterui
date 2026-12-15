import { notFound } from "next/navigation";
import AsyncButtonDemo from "@/components/async-button/examples/demo";

/** Development-only page that shows every async button state. */
export default function AsyncButtonLabPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return <AsyncButtonDemo />;
}
