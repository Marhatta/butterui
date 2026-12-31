"use client";

import {
  CreditCardIcon,
  MessageCircleIcon,
  UserIcon,
  UsersIcon,
} from "lucide-react";
import { useState } from "react";
import {
  ProductTour,
  type TourStep,
} from "@/components/product-tour/product-tour";
import { ExampleApp } from "./parts/example-app";
import { ExampleButton, FIELD, TourStart } from "./parts/example-button";
import { ExamplePerson } from "./parts/example-person";
import { wait } from "./parts/wait";

const TABS = [
  { name: "Profile", icon: <UserIcon /> },
  { name: "Billing", icon: <CreditCardIcon /> },
  { name: "Team", icon: <UsersIcon /> },
];

const PEOPLE = ["Maya Lind", "Priya Shah", "Jonas Berg"];

/** Steps that open a tab, or wait for data, before they show. */
export default function ProductTourPrepare() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("Profile");
  const [people, setPeople] = useState<string[] | null>(PEOPLE);

  const steps: TourStep[] = [
    {
      id: "tabs",
      target: "#settings-tabs",
      title: "All your settings",
      content: "You, your plan and your team, each in its own tab.",
      prepare: () => setTab("Profile"),
    },
    {
      id: "plan",
      target: "#settings-plan",
      title: "See how much is left",
      content: "The tour opened this tab for you.",
      prepare: () => setTab("Billing"),
    },
    {
      id: "team",
      target: "#settings-team",
      title: "Your team",
      content: "This list loads slowly. The tour waited until it was there.",
      prepare: async () => {
        setTab("Team");
        setPeople(null);
        await wait(1200);
        setPeople(PEOPLE);
      },
    },
  ];

  return (
    <ExampleApp
      name="Chatter"
      logo={<MessageCircleIcon />}
      title="Settings"
      nav={[{ label: "Settings", icon: <UserIcon /> }]}
      actions={<TourStart onClick={() => setOpen(true)} />}
    >
      <div
        id="settings-tabs"
        className="inline-flex max-w-full gap-1 rounded-lg bg-butterui-background p-1"
      >
        {TABS.map(({ name, icon }) => (
          <ExampleButton
            key={name}
            aria-pressed={tab === name}
            onClick={() => setTab(name)}
            className="border-transparent bg-transparent aria-pressed:border-butterui-border aria-pressed:bg-butterui-surface aria-pressed:shadow-sm [&_svg]:hidden @md:[&_svg]:block"
          >
            {icon}
            {name}
          </ExampleButton>
        ))}
      </div>

      <div className="mt-5 grid max-w-sm gap-4">
        {tab === "Profile" && (
          <>
            <div className="flex items-center gap-3">
              <ExamplePerson name="Maya Lind" className="size-14 text-lg" />
              <div>
                <p className="font-semibold text-base">Maya Lind</p>
                <p className="text-butterui-muted">Designer in Oslo</p>
              </div>
            </div>
            <label className="grid gap-1.5 font-medium">
              Status
              <input defaultValue="Out for lunch until 1" className={FIELD} />
            </label>
          </>
        )}
        {tab === "Billing" && (
          <div
            id="settings-plan"
            className="rounded-xl border border-butterui-border p-4"
          >
            <div className="flex items-baseline justify-between">
              <p className="font-semibold text-base">Team plan</p>
              <p className="text-butterui-muted">$24 a month</p>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-butterui-raised">
              <div className="h-full w-2/3 rounded-full bg-butterui-accent-fill" />
            </div>
            <p className="mt-2 text-butterui-muted">
              6.7 of 10 GB used. It starts again on January 1.
            </p>
          </div>
        )}
        {tab === "Team" &&
          (people ? (
            <ul id="settings-team" className="rounded-lg">
              {people.map((name) => (
                <li key={name} className="flex h-12 items-center gap-3">
                  <ExamplePerson name={name} />
                  {name}
                </li>
              ))}
            </ul>
          ) : (
            <div className="animate-pulse motion-reduce:animate-none">
              <span className="sr-only">Loading your team</span>
              {PEOPLE.map((name) => (
                <div key={name} className="flex h-12 items-center gap-3">
                  <div className="size-7 rounded-full bg-butterui-raised" />
                  <div className="h-3 w-28 rounded bg-butterui-raised" />
                </div>
              ))}
            </div>
          ))}
      </div>
      <ProductTour steps={steps} open={open} onOpenChange={setOpen} />
    </ExampleApp>
  );
}
