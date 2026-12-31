"use client";

import {
  FileTextIcon,
  HouseIcon,
  NotebookPenIcon,
  StarIcon,
} from "lucide-react";
import { useRef, useState } from "react";
import {
  ProductTour,
  type TourStep,
} from "@/components/product-tour/product-tour";
import { ExampleApp } from "./parts/example-app";
import { ExampleButton, FIELD } from "./parts/example-button";
import { ExamplePerson } from "./parts/example-person";

const NAV = [
  { label: "Home", icon: <HouseIcon /> },
  { label: "Handbook", icon: <FileTextIcon /> },
  { label: "Starred", icon: <StarIcon /> },
];

/** The first time people share a page, the tour helps them in the dialog. */
export default function ProductTourInADialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [guest, setGuest] = useState<string | null>(null);

  const steps: TourStep[] = [
    {
      id: "who",
      target: "#share-who",
      title: "Who should see it?",
      content: "A name is enough for people on your team.",
      hint: "Type a name, then press Add.",
      waitFor: () => guest !== null,
    },
    {
      id: "access",
      target: "#share-access",
      title: "Choose what they can do",
      content: "Pick Can read if they only need to look.",
    },
  ];

  function share() {
    setGuest(null);
    setName("");
    dialog.current?.showModal();
    setOpen(true);
  }

  return (
    <ExampleApp
      name="Notebook"
      logo={<NotebookPenIcon />}
      nav={NAV}
      current={1}
      title="Team handbook"
      actions={
        <ExampleButton primary onClick={share}>
          Share
        </ExampleButton>
      }
      className="px-6 py-7"
    >
      <div className="grid max-w-md gap-3 leading-relaxed">
        <p className="font-semibold text-2xl tracking-tight">Your first week</p>
        <p className="text-butterui-muted">
          Welcome! You don't have to know everything on Friday. Meet the team,
          set up your computer, and ask a lot of questions.
        </p>
        <p className="mt-2 font-semibold">Monday</p>
        <p className="text-butterui-muted">
          Coffee with Priya at 10, then a walk through the office. Lunch is on
          us.
        </p>
        <p className="mt-2 font-semibold">Tuesday</p>
        <p className="text-butterui-muted">
          Pick one small thing to fix, and ship it before you go home.
        </p>
      </div>
      <dialog
        ref={dialog}
        aria-label="Share this page"
        className="m-auto w-96 max-w-[calc(100vw-2rem)] rounded-xl border border-butterui-border bg-butterui-surface p-5 text-butterui-foreground text-sm shadow-xl backdrop:bg-black/40"
      >
        <p className="font-semibold text-base">Share "Your first week"</p>
        <form
          id="share-who"
          onSubmit={(event) => {
            event.preventDefault();
            if (name.trim()) setGuest(name.trim());
            setName("");
          }}
          className="mt-4 flex gap-2 rounded-md"
        >
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-label="Name"
            placeholder="Jonas Berg"
            autoComplete="off"
            className={FIELD}
          />
          <ExampleButton type="submit" className="h-10">
            Add
          </ExampleButton>
        </form>
        <ul className="mt-3 grid min-h-24 content-start">
          <li className="flex h-12 items-center gap-3">
            <ExamplePerson name="Maya Lind" />
            <span className="flex-1">Maya Lind (you)</span>
            <span className="text-butterui-muted">Owner</span>
          </li>
          {guest && (
            <li className="flex h-12 items-center gap-3">
              <ExamplePerson name={guest} />
              <span className="min-w-0 flex-1 truncate">{guest}</span>
              <select
                id="share-access"
                aria-label={`What ${guest} can do`}
                className="h-9 cursor-pointer rounded-md bg-butterui-surface px-1 pointer-coarse:h-11 pointer-coarse:text-base"
              >
                <option>Can edit</option>
                <option>Can read</option>
              </select>
            </li>
          )}
        </ul>
        <div className="mt-3 flex justify-end">
          <ExampleButton primary onClick={() => dialog.current?.close()}>
            Done
          </ExampleButton>
        </div>
      </dialog>
      <ProductTour steps={steps} open={open} onOpenChange={setOpen} />
    </ExampleApp>
  );
}
