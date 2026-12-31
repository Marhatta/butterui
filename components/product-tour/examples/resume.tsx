"use client";

import { ArchiveIcon, InboxIcon, MailIcon, SearchIcon } from "lucide-react";
import { useState } from "react";
import {
  ProductTour,
  type TourStep,
} from "@/components/product-tour/product-tour";
import { cn } from "@/lib/utils";
import { ExampleApp } from "./parts/example-app";
import { ExampleButton, FIELD, TourStart } from "./parts/example-button";
import { ExamplePerson } from "./parts/example-person";

const STEPS: TourStep[] = [
  {
    id: "newest",
    target: "#mail-newest",
    title: "New mail is on top",
    content: "Bold means you haven't read it.",
  },
  {
    id: "archive",
    target: "#mail-archive",
    side: "left",
    title: "Done with it? Archive it",
    content: "It leaves your inbox, and you can still find it.",
  },
  {
    id: "search",
    target: "#mail-search",
    title: "Find anything again",
    content: "Search by name, by word or by date.",
  },
];

const MAILS = [
  {
    from: "Priya Shah",
    subject: "Photos from Saturday",
    text: "They turned out great! Have a look at the third one.",
  },
  {
    from: "Harbor Yoga",
    subject: "Your class on Thursday",
    text: "See you at 18:30. Bring a towel.",
  },
  {
    from: "Jonas Berg",
    subject: "Re: Lunch?",
    text: "Friday works. The place by the station?",
  },
];

/** Leave halfway and go on where you left, or jump to one step. */
export default function ProductTourResume() {
  const [open, setOpen] = useState(false);
  // Your app would keep this, such as in the person's account.
  const [step, setStep] = useState("newest");

  function openAt(id: string) {
    setStep(id);
    setOpen(true);
  }

  return (
    <ExampleApp
      name="Pigeon"
      logo={<MailIcon />}
      nav={[
        { label: "Inbox", icon: <InboxIcon />, count: 3 },
        { label: "Archive", icon: <ArchiveIcon /> },
      ]}
      title="Inbox"
      actions={
        step === "newest" ? (
          <TourStart onClick={() => setOpen(true)} />
        ) : (
          <ExampleButton onClick={() => setOpen(true)}>
            Continue the tour
          </ExampleButton>
        )
      }
      className="flex flex-col p-0"
    >
      <label id="mail-search" className="relative m-3 rounded-md">
        <SearchIcon
          aria-hidden="true"
          className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-butterui-muted"
        />
        <input
          type="search"
          aria-label="Search your mail"
          placeholder="Search"
          className={`${FIELD} ps-9`}
        />
      </label>
      <ul>
        {MAILS.map(({ from, subject, text }, index) => (
          <li
            key={from}
            id={index === 0 ? "mail-newest" : undefined}
            className="flex items-center gap-3 border-butterui-border border-t px-4 py-3"
          >
            <ExamplePerson name={from} className="size-9 text-xs" />
            <div className="min-w-0 flex-1">
              <div className={cn("truncate", index === 0 && "font-semibold")}>
                {subject}
              </div>
              <div className="truncate text-butterui-muted">
                {from}: {text}
              </div>
            </div>
            <ExampleButton
              id={index === 0 ? "mail-archive" : undefined}
              className={index === 0 ? "" : "hidden @md:inline-flex"}
            >
              Archive
            </ExampleButton>
          </li>
        ))}
      </ul>
      <p className="mt-auto border-butterui-border border-t px-4 py-3 text-butterui-muted">
        New here?{" "}
        <button
          type="button"
          onClick={() => openAt("archive")}
          className="cursor-pointer font-medium text-butterui-accent underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-butterui-ring"
        >
          What does Archive do?
        </button>
      </p>
      <ProductTour
        steps={STEPS}
        open={open}
        onOpenChange={setOpen}
        step={step}
        onStepChange={setStep}
        onFinish={() => setStep("newest")}
      />
    </ExampleApp>
  );
}
