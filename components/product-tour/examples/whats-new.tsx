"use client";

import { GiftIcon, ListIcon, RepeatIcon, WalletIcon } from "lucide-react";
import { useState } from "react";
import {
  ProductTour,
  type TourStep,
} from "@/components/product-tour/product-tour";
import { ExampleApp } from "./parts/example-app";
import { ExampleButton } from "./parts/example-button";
import {
  BothPicture,
  GroupsPicture,
  SharePicture,
} from "./parts/whats-new-pictures";

// No step has a `target`, so the card stays in the middle of the screen.
const STEPS: TourStep[] = [
  {
    id: "hello",
    title: "Two new things in Pocket",
    content: "You asked for them, and now they're here.",
    media: <BothPicture />,
  },
  {
    id: "share",
    title: "Share a bill",
    content: "Pick who was there. Everyone gets their part, and a reminder.",
    media: <SharePicture />,
  },
  {
    id: "groups",
    title: "See where your money goes",
    content: "Your month in groups, from the biggest to the smallest.",
    media: <GroupsPicture />,
    nextLabel: "Show my month",
  },
];

const PAYMENTS = [
  { name: "Rent", group: "Home", amount: 720 },
  { name: "Green Market", group: "Food", amount: 86 },
  { name: "Train pass", group: "Travel", amount: 64 },
  { name: "Dinner with Ana", group: "Food", amount: 84 },
  { name: "Power and water", group: "Home", amount: 110 },
];

const GROUPS = [
  { name: "Home", amount: 830 },
  { name: "Food", amount: 170 },
  { name: "Travel", amount: 64 },
];

// The biggest group fills the whole bar.
const BIGGEST = 830;

const NAV = [
  { label: "Payments", icon: <ListIcon /> },
  { label: "Monthly", icon: <RepeatIcon /> },
  { label: "Savings", icon: <WalletIcon /> },
];

/** News about an app. It isn't about one place on the page, so no step points at one. */
export default function ProductTourWhatsNew() {
  const [open, setOpen] = useState(false);
  const [isGrouped, setGrouped] = useState(false);

  return (
    <ExampleApp
      name="Pocket"
      logo={<WalletIcon />}
      nav={NAV}
      title="January"
      actions={
        <ExampleButton onClick={() => setOpen(true)}>
          <GiftIcon aria-hidden="true" />
          What's new
        </ExampleButton>
      }
    >
      <fieldset className="mb-2 flex gap-1">
        <legend className="sr-only">Show</legend>
        <ExampleButton
          aria-pressed={!isGrouped}
          onClick={() => setGrouped(false)}
        >
          Payments
        </ExampleButton>
        <ExampleButton
          aria-pressed={isGrouped}
          onClick={() => setGrouped(true)}
        >
          Groups
        </ExampleButton>
      </fieldset>
      {isGrouped ? <Groups /> : <Payments />}
      <ProductTour
        steps={STEPS}
        open={open}
        onOpenChange={setOpen}
        onFinish={() => setGrouped(true)}
      />
    </ExampleApp>
  );
}

function Payments() {
  return (
    <ul className="divide-y divide-butterui-border">
      {PAYMENTS.map(({ name, group, amount }) => (
        <li key={name} className="flex items-center gap-3 py-3">
          <span className="font-medium">{name}</span>
          <span className="text-butterui-muted text-xs">{group}</span>
          <span className="ms-auto tabular-nums">${amount}</span>
        </li>
      ))}
    </ul>
  );
}

function Groups() {
  return (
    <ul className="grid gap-6 py-4">
      {GROUPS.map(({ name, amount }) => (
        <li key={name}>
          <p className="mb-2 flex justify-between">
            <span className="font-medium">{name}</span>
            <span className="tabular-nums">${amount}</span>
          </p>
          <div className="h-3 rounded-full bg-butterui-raised">
            <div
              style={{ width: `${(amount / BIGGEST) * 100}%` }}
              className="h-full rounded-full bg-butterui-accent-fill"
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
