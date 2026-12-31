"use client";

import {
  BookmarkIcon,
  BookOpenIcon,
  HighlighterIcon,
  LibraryIcon,
} from "lucide-react";
import { useState } from "react";
import {
  ProductTour,
  TourButton,
  type TourStep,
  useTour,
} from "@/components/product-tour/product-tour";
import { ExampleApp } from "./parts/example-app";
import { TourStart } from "./parts/example-button";

type Look = "light" | "dark";

/** Your own buttons. `useTour` lets them move the tour. */
function LookButtons({ onPick }: { onPick: (look: Look) => void }) {
  const { next } = useTour();
  const pick = (look: Look) => {
    onPick(look);
    next();
  };

  return (
    <>
      <TourButton onClick={() => pick("light")}>Keep it light</TourButton>
      <TourButton primary onClick={() => pick("dark")}>
        Go dark
      </TourButton>
    </>
  );
}

/** A small page of a book, in one of the two looks. */
function MiniPage({ look }: { look: Look }) {
  return (
    <div className={`${look} grid gap-1.5 bg-butterui-background p-4`}>
      <div className="h-2 w-1/2 rounded-full bg-butterui-accent-fill" />
      {["w-full", "w-11/12", "w-full", "w-2/3"].map((width, line) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: the lines never change
          key={line}
          className={`h-1.5 rounded-full bg-butterui-foreground/25 ${width}`}
        />
      ))}
    </div>
  );
}

const NAV = [
  { label: "Reading", icon: <BookOpenIcon /> },
  { label: "Library", icon: <LibraryIcon /> },
  { label: "Saved", icon: <BookmarkIcon /> },
];

/** A picture, a link and your own buttons in the card. */
export default function ProductTourRichContent() {
  const [open, setOpen] = useState(false);
  const [look, setLook] = useState<Look>("light");

  const steps: TourStep[] = [
    {
      id: "look",
      title: "When do you read?",
      content: "Dark is easier on your eyes at night.",
      media: (
        <div className="grid h-32 grid-cols-2">
          <MiniPage look="light" />
          <MiniPage look="dark" />
        </div>
      ),
      actions: <LookButtons onPick={setLook} />,
    },
    {
      id: "highlight",
      target: "#reader-highlight",
      title: "Keep the good parts",
      content: (
        <>
          Select any text to mark it. You find it again under Saved. Read more
          about{" "}
          <a href="/docs/theming" target="_blank" rel="noreferrer">
            colors
          </a>
          .
        </>
      ),
    },
  ];

  return (
    <div className={`${look} flex w-full justify-center`}>
      <ExampleApp
        name="Pageturn"
        logo={<BookOpenIcon />}
        nav={NAV}
        title="The Lighthouse Year"
        actions={
          <TourStart
            onClick={() => {
              setLook("light");
              setOpen(true);
            }}
          />
        }
        className="px-6 py-7"
      >
        <article className="mx-auto max-w-sm font-serif text-base leading-relaxed">
          <p className="mb-1 font-sans text-butterui-muted text-xs">
            Chapter 3
          </p>
          <h4 className="mb-4 font-semibold text-2xl">The first storm</h4>
          <p>
            The wind came up in the afternoon, and by six the whole island was
            humming.{" "}
            <mark
              id="reader-highlight"
              className="rounded-sm bg-butterui-accent-fill/35 text-butterui-foreground"
            >
              Nobody had told Ines how loud the sea could be.
            </mark>{" "}
            She lit the lamp, counted the steps down, and put the kettle on.
          </p>
          <p className="mt-4 flex items-center gap-2 font-sans text-butterui-muted text-xs">
            <HighlighterIcon aria-hidden="true" className="size-3.5" />1 part
            marked
          </p>
        </article>
        <ProductTour steps={steps} open={open} onOpenChange={setOpen} />
      </ExampleApp>
    </div>
  );
}
