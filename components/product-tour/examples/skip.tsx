"use client";

import {
  CircleHelpIcon,
  ClockIcon,
  FileTextIcon,
  PlayIcon,
  SquareIcon,
  TimerIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  ProductTour,
  type TourStep,
} from "@/components/product-tour/product-tour";
import { ExampleApp } from "./parts/example-app";
import { ExampleButton } from "./parts/example-button";

const TOUR: TourStep[] = [
  {
    id: "timer",
    target: "#time-timer",
    title: "One press starts the clock",
    content: "Press it again when you take a break.",
  },
  {
    id: "today",
    target: "#time-today",
    side: "top",
    title: "Your day, hour by hour",
    content: "Every time you stop, the work lands here.",
  },
  {
    id: "total",
    target: "#time-total",
    title: "Ready for the invoice",
    content: "This is what you can bill today.",
  },
];

const HELP_TIP: TourStep[] = [
  {
    id: "help",
    target: "#time-help",
    title: "No time now?",
    content: "The tour is here when you need it.",
    nextLabel: "Got it",
  },
];

const NAV = [
  { label: "Today", icon: <ClockIcon /> },
  { label: "Invoices", icon: <FileTextIcon /> },
];

const WORK = [
  { id: 1, name: "Logo sketches", client: "Fern Coffee", minutes: 95 },
  { id: 2, name: "Call about the menu", client: "Fern Coffee", minutes: 30 },
  { id: 3, name: "New photos", client: "Harbor Yoga", minutes: 70 },
];

const asHours = (minutes: number) =>
  `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;

/** After Skip, a tip shows where to find the tour again. */
export default function ProductTourSkip() {
  const [isTourOpen, setTourOpen] = useState(false);
  const [wasClosed, setWasClosed] = useState(false);
  // Your app would save this for each person.
  const [knowsHelp, setKnowsHelp] = useState(false);
  const [isHelpOpen, setHelpOpen] = useState(false);
  const [isRunning, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => setSeconds((now) => now + 1), 1000);
    return () => clearInterval(timer);
  }, [isRunning]);

  function startTour() {
    setHelpOpen(false);
    setTourOpen(true);
  }

  return (
    <ExampleApp
      name="Hourly"
      logo={<TimerIcon />}
      nav={NAV}
      title="Thursday"
      actions={
        <div className="relative">
          <ExampleButton
            id="time-help"
            aria-expanded={isHelpOpen}
            onClick={() => setHelpOpen(!isHelpOpen)}
          >
            <CircleHelpIcon aria-hidden="true" />
            Help
          </ExampleButton>
          {isHelpOpen && (
            <div className="absolute end-0 top-full z-10 mt-2 grid w-56 gap-2 rounded-lg border border-butterui-border bg-butterui-surface p-3 shadow-lg">
              <p className="text-butterui-muted">
                New here, or forgot something?
              </p>
              <ExampleButton onClick={startTour}>Take the tour</ExampleButton>
            </div>
          )}
        </div>
      }
    >
      {!wasClosed && (
        <div className="mb-3 flex items-center justify-between gap-3 rounded-lg bg-butterui-raised p-3">
          <p>
            <span className="font-medium">Welcome!</span> See how it works in a
            minute.
          </p>
          <ExampleButton primary onClick={startTour}>
            Show me
          </ExampleButton>
        </div>
      )}
      <div className="flex items-center justify-between gap-3">
        <div
          id="time-timer"
          className="flex items-center gap-3 rounded-lg p-1 pe-3"
        >
          <ExampleButton
            onClick={() => setRunning(!isRunning)}
            className="min-w-24"
          >
            {isRunning ? (
              <SquareIcon aria-hidden="true" />
            ) : (
              <PlayIcon aria-hidden="true" />
            )}
            {isRunning ? "Stop" : "Start"}
          </ExampleButton>
          <span className="font-semibold text-xl tabular-nums">
            0:{String(Math.floor(seconds / 60)).padStart(2, "0")}:
            {String(seconds % 60).padStart(2, "0")}
          </span>
        </div>
        <p id="time-total" className="rounded-md px-2 py-1 text-end">
          <span className="block text-butterui-muted text-xs">To bill</span>
          <span className="font-semibold">$260</span>
        </p>
      </div>
      <ul id="time-today" className="mt-3 rounded-lg">
        {WORK.map(({ id, name, client, minutes }) => (
          <li
            key={id}
            className="flex items-center gap-3 border-butterui-border border-t px-2 py-3 first:border-0"
          >
            <div className="min-w-0 flex-1">
              <div className="truncate font-medium">{name}</div>
              <div className="truncate text-butterui-muted">{client}</div>
            </div>
            <span className="tabular-nums">{asHours(minutes)}</span>
          </li>
        ))}
      </ul>

      <ProductTour
        steps={TOUR}
        open={isTourOpen}
        onOpenChange={(open) => {
          setTourOpen(open);
          setWasClosed(true);
        }}
        // People who saw all of it don't need the tip.
        onFinish={() => setKnowsHelp(true)}
      />
      <ProductTour
        steps={HELP_TIP}
        focusMode={false}
        open={wasClosed && !isTourOpen && !knowsHelp}
        onOpenChange={() => setKnowsHelp(true)}
      />
    </ExampleApp>
  );
}
