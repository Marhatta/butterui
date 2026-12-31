import ProductTourCalendar from "@/components/product-tour/examples/calendar";
import ProductTourDemo from "@/components/product-tour/examples/demo";
import ProductTourDoItYourself from "@/components/product-tour/examples/do-it-yourself";
import ProductTourFirstInvoice from "@/components/product-tour/examples/first-invoice";
import ProductTourInADialog from "@/components/product-tour/examples/in-a-dialog";
import ProductTourLongReport from "@/components/product-tour/examples/long-report";
import ProductTourPageStaysUsable from "@/components/product-tour/examples/page-stays-usable";
import ProductTourPrepare from "@/components/product-tour/examples/prepare";
import ProductTourMedia from "@/components/product-tour/examples/preview";
import ProductTourResume from "@/components/product-tour/examples/resume";
import ProductTourRichContent from "@/components/product-tour/examples/rich-content";
import ProductTourSkip from "@/components/product-tour/examples/skip";
import ProductTourWaitForApp from "@/components/product-tour/examples/wait-for-app";
import ProductTourWhatsNew from "@/components/product-tour/examples/whats-new";
import { type Scenario, ScenarioGrid } from "../scenario-grid";

// The same files the docs page shows under "Examples".
const EXAMPLES = [
  { title: "In the middle of the screen", Example: ProductTourWhatsNew },
  { title: "Steps people do themselves", Example: ProductTourDoItYourself },
  { title: "Wait for your app", Example: ProductTourWaitForApp },
  { title: "Get the page ready", Example: ProductTourPrepare },
  { title: "Video, pictures and links", Example: ProductTourMedia },
  { title: "Your own buttons", Example: ProductTourRichContent },
  { title: "Keep the page usable", Example: ProductTourPageStaysUsable },
  { title: "When people skip it", Example: ProductTourSkip },
  { title: "Go on later", Example: ProductTourResume },
];

// The same files the docs page shows under "Real-world examples".
const SCENARIOS: Scenario[] = [
  {
    title: "Invoices",
    what: "Someone's first invoice, from New to Sent.",
    Example: ProductTourFirstInvoice,
  },
  {
    title: "Calendar",
    what: "Something new in an app people already know.",
    Example: ProductTourCalendar,
  },
  {
    title: "Share dialog",
    what: "The tour is on a dialog that's already open.",
    Example: ProductTourInADialog,
  },
  {
    title: "Weekly report",
    what: "Only the required props, on a list that scrolls.",
    Example: ProductTourLongReport,
  },
];

/** Development-only page that shows every kind of step, the examples, then real-world uses. */
export default function ProductTourLabPage() {
  return (
    <>
      <ProductTourDemo />
      <div className="grid gap-6 bg-butterui-background p-6 text-butterui-foreground lg:grid-cols-2">
        {EXAMPLES.map(({ title, Example }) => (
          <section
            key={title}
            className="flex flex-col gap-3 rounded-2xl border border-butterui-border p-5"
          >
            <h2 className="font-medium">{title}</h2>
            <Example />
          </section>
        ))}
      </div>
      <ScenarioGrid scenarios={SCENARIOS} />
    </>
  );
}
