"use client";

import {
  ChartColumnIcon,
  ChartLineIcon,
  ShoppingBagIcon,
  UsersIcon,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import { ProductTour } from "@/components/product-tour/product-tour";
import { ExampleApp } from "./parts/example-app";
import { TourStart } from "./parts/example-button";

const STEPS = [
  {
    id: "visits",
    target: "#report-visits",
    title: "Thursday was your best day",
  },
  {
    id: "pages",
    target: "#report-pages",
    title: "This is what brought them in",
  },
  {
    id: "sales",
    target: "#report-sales",
    title: "And this is what they bought",
  },
];

const NAV = [
  { label: "This week", icon: <ChartLineIcon /> },
  { label: "Sales", icon: <ShoppingBagIcon /> },
  { label: "Customers", icon: <UsersIcon /> },
];

const PAGES = [
  { name: "Summer sale", width: "w-full", visits: "1,840" },
  { name: "Home", width: "w-3/4", visits: "1,390" },
  { name: "Oak side table", width: "w-2/5", visits: "720" },
];

const SALES = [
  { day: "Mon", height: "h-2/5" },
  { day: "Tue", height: "h-1/2" },
  { day: "Wed", height: "h-3/5" },
  { day: "Thu", height: "h-full" },
  { day: "Fri", height: "h-3/4" },
];

/** Only the required props, on a page that scrolls by itself. */
export default function ProductTourLongReport() {
  const [open, setOpen] = useState(false);

  return (
    <ExampleApp
      name="Pulse"
      logo={<ChartColumnIcon />}
      nav={NAV}
      title="This week"
      actions={<TourStart onClick={() => setOpen(true)} />}
      className="p-0"
    >
      <div className="grid h-84 content-start gap-3 overflow-y-auto p-4 scrollbar-thin">
        <Panel id="report-visits" title="Visits" value="4,210">
          <svg
            viewBox="0 0 300 80"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="h-24 w-full"
          >
            <path
              d="M0 62C30 58 40 44 75 46s45 14 75 2S200 8 225 10s40 26 75 20V80H0Z"
              className="fill-butterui-accent-fill/20"
            />
            <path
              d="M0 62C30 58 40 44 75 46s45 14 75 2S200 8 225 10s40 26 75 20"
              fill="none"
              strokeWidth="2.5"
              vectorEffect="non-scaling-stroke"
              className="stroke-butterui-accent-fill"
            />
          </svg>
        </Panel>
        <Panel id="report-pages" title="Best pages" value="3">
          <ul className="grid gap-2.5">
            {PAGES.map(({ name, width, visits }) => (
              <li key={name} className="grid gap-1">
                <span className="flex justify-between">
                  {name}
                  <span className="text-butterui-muted tabular-nums">
                    {visits}
                  </span>
                </span>
                <span
                  className={`h-1.5 rounded-full bg-butterui-accent-fill ${width}`}
                />
              </li>
            ))}
          </ul>
        </Panel>
        <Panel id="report-sales" title="Sales" value="$8,940">
          <div className="flex h-28 items-end gap-3">
            {SALES.map(({ day, height }) => (
              <div
                key={day}
                className="flex h-full flex-1 flex-col justify-end gap-1.5 text-center text-butterui-muted text-xs"
              >
                <div className="flex min-h-0 flex-1 items-end">
                  <div
                    className={`w-full rounded-md bg-butterui-accent-fill ${height} ${day === "Thu" ? "" : "opacity-40"}`}
                  />
                </div>
                {day}
              </div>
            ))}
          </div>
        </Panel>
      </div>
      <ProductTour steps={STEPS} open={open} onOpenChange={setOpen} />
    </ExampleApp>
  );
}

function Panel({
  id,
  title,
  value,
  children,
}: {
  id: string;
  title: string;
  value: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className="grid gap-3 rounded-xl border border-butterui-border p-4"
    >
      <p className="flex items-baseline justify-between">
        <span className="font-medium">{title}</span>
        <span className="font-semibold text-lg tabular-nums">{value}</span>
      </p>
      {children}
    </section>
  );
}
