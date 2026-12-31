"use client";

import {
  ChartLineIcon,
  CheckIcon,
  GlobeIcon,
  LayoutTemplateIcon,
  LoaderCircleIcon,
  RocketIcon,
  SettingsIcon,
} from "lucide-react";
import { useState } from "react";
import {
  ProductTour,
  type TourStep,
} from "@/components/product-tour/product-tour";
import { ExampleApp } from "./parts/example-app";
import { ExampleButton, TourStart } from "./parts/example-button";
import { wait } from "./parts/wait";

const JOBS = ["Checking the pages", "Making pictures smaller", "Going live"];

const NAV = [
  { label: "Website", icon: <LayoutTemplateIcon /> },
  { label: "Visitors", icon: <ChartLineIcon /> },
  { label: "Settings", icon: <SettingsIcon /> },
];

/** A step that goes on once the website is really live. */
export default function ProductTourWaitForApp() {
  const [open, setOpen] = useState(false);
  // How many jobs are done. Null before people press Publish.
  const [done, setDone] = useState<number | null>(null);
  const isLive = done === JOBS.length;

  const steps: TourStep[] = [
    {
      id: "publish",
      target: "#site-publish",
      title: "Show it to the world",
      content: "You can keep changing it after this.",
      hint: "Press Publish. The tour goes on once it's live.",
      waitFor: () => (done !== null && !isLive ? "pending" : isLive),
    },
    {
      id: "address",
      target: "#site-address",
      title: "You're live!",
      content: "Share this address with anyone.",
    },
  ];

  // Your app would publish the site here.
  async function publish() {
    if (done !== null) return;
    for (let job = 0; job <= JOBS.length; job++) {
      setDone(job);
      await wait(900);
    }
  }

  function start() {
    setDone(null);
    setOpen(true);
  }

  return (
    <ExampleApp
      name="Sitely"
      logo={<GlobeIcon />}
      nav={NAV}
      title="Fern Coffee"
      actions={
        <>
          <TourStart onClick={start} />
          <ExampleButton
            id="site-publish"
            primary
            aria-disabled={done !== null}
            onClick={publish}
          >
            <RocketIcon aria-hidden="true" />
            {isLive ? "Published" : "Publish"}
          </ExampleButton>
        </>
      }
    >
      <div className="overflow-hidden rounded-lg border border-butterui-border">
        <div className="flex h-10 items-center justify-center bg-butterui-background">
          <p
            id="site-address"
            className="flex items-center gap-1.5 rounded-md bg-butterui-surface px-3 py-1 text-xs"
          >
            <span
              className={`size-1.5 rounded-full ${isLive ? "bg-butterui-success" : "bg-butterui-muted/50"}`}
            />
            {isLive ? "ferncoffee.example" : "Not published yet"}
          </p>
        </div>
        <div className="grid justify-items-center gap-2 bg-butterui-primary/15 px-4 py-8 text-center">
          <p className="font-semibold text-2xl tracking-tight">
            Slow mornings, good coffee.
          </p>
          <p className="text-butterui-muted">Open every day from 7 to 4.</p>
          <span className="mt-2 rounded-full bg-butterui-foreground px-4 py-1.5 font-medium text-butterui-surface text-xs">
            See the menu
          </span>
        </div>
      </div>
      <ul className="mt-4 grid gap-2" aria-live="polite">
        {done !== null &&
          JOBS.slice(0, done + 1).map((job, index) => (
            <li key={job} className="flex items-center gap-2">
              {index < done ? (
                <CheckIcon
                  aria-hidden="true"
                  className="size-4 text-butterui-success"
                />
              ) : (
                <LoaderCircleIcon
                  aria-hidden="true"
                  className="size-4 animate-spin text-butterui-accent motion-reduce:animate-none"
                />
              )}
              {job}
            </li>
          ))}
      </ul>
      <ProductTour steps={steps} open={open} onOpenChange={setOpen} />
    </ExampleApp>
  );
}
