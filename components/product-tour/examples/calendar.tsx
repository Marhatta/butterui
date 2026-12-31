"use client";

import { CalendarDaysIcon, SunIcon, UsersIcon } from "lucide-react";
import { type ReactNode, useState } from "react";
import {
  ProductTour,
  type TourStep,
} from "@/components/product-tour/product-tour";
import { cn } from "@/lib/utils";
import { ExampleApp } from "./parts/example-app";
import { ExampleButton, TourStart } from "./parts/example-button";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];

const MEETINGS = [
  { name: "Team", day: 1, from: 1, hours: 1 },
  { name: "Review", day: 2, from: 3, hours: 2 },
  { name: "Lunch", day: 3, from: 4, hours: 1 },
  { name: "Priya", day: 4, from: 2, hours: 1 },
  { name: "Demo", day: 5, from: 1, hours: 2 },
];

const QUIET = [
  { day: 1, from: 3, hours: 3 },
  { day: 3, from: 1, hours: 2 },
  { day: 5, from: 4, hours: 2 },
];

const NAV = [
  { label: "Week", icon: <CalendarDaysIcon /> },
  { label: "Today", icon: <SunIcon /> },
  { label: "Shared", icon: <UsersIcon /> },
];

/** Something new in an app people already know. */
export default function ProductTourCalendar() {
  const [open, setOpen] = useState(false);
  const [isQuiet, setQuiet] = useState(false);

  const steps: TourStep[] = [
    {
      id: "find",
      target: "#week-quiet",
      title: "New: quiet time",
      content: "We look for the gaps in your week, and keep them free.",
      hint: "Press it and watch your week.",
      waitFor: "click",
      prepare: () => setQuiet(false),
    },
    {
      id: "block",
      target: "#week-block",
      side: "right",
      title: "Three hours, just for you",
      content: "Others see you as busy, and your phone stays silent.",
      prepare: () => setQuiet(true),
    },
  ];

  return (
    <ExampleApp
      name="Weekly"
      logo={<CalendarDaysIcon />}
      nav={NAV}
      title="January"
      actions={
        <>
          <TourStart onClick={() => setOpen(true)} />
          <ExampleButton
            id="week-quiet"
            aria-pressed={isQuiet}
            onClick={() => setQuiet(!isQuiet)}
          >
            Quiet time
          </ExampleButton>
        </>
      }
      className="p-3"
    >
      <div className="grid grid-cols-5 gap-1.5 pb-2 text-center text-butterui-muted text-xs">
        {DAYS.map((day, index) => (
          <p key={day}>
            {day}{" "}
            <span className="font-semibold text-butterui-foreground">
              {index + 4}
            </span>
          </p>
        ))}
      </div>
      <div className="grid h-72 grid-cols-5 grid-rows-6 gap-1.5 rounded-lg bg-[linear-gradient(var(--butterui-border)_1px,transparent_1px)] bg-size-[100%_calc(100%/6)]">
        {MEETINGS.map((one) => (
          <Block key={one.name} {...one} className="bg-butterui-raised">
            {one.name}
          </Block>
        ))}
        {QUIET.map((one, index) => (
          <Block
            key={one.day}
            {...one}
            id={index === 0 ? "week-block" : undefined}
            className={cn(
              "bg-butterui-primary text-butterui-primary-foreground transition-[opacity,scale] duration-300 motion-reduce:transition-none",
              isQuiet ? "" : "scale-90 opacity-0",
            )}
          >
            {isQuiet && "Quiet"}
          </Block>
        ))}
      </div>
      <ProductTour steps={steps} open={open} onOpenChange={setOpen} />
    </ExampleApp>
  );
}

function Block({
  id,
  day,
  from,
  hours,
  className,
  children,
}: {
  id?: string;
  day: number;
  from: number;
  hours: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      id={id}
      style={{ gridColumn: day, gridRow: `${from} / span ${hours}` }}
      className={cn(
        "truncate rounded-md p-1 font-medium text-xs @md:p-2",
        className,
      )}
    >
      {children}
    </div>
  );
}
