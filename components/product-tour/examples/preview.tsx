"use client";

import {
  ArrowUpRightIcon,
  ImageIcon,
  InboxIcon,
  MailIcon,
  MonitorIcon,
  SendIcon,
  SmartphoneIcon,
  TypeIcon,
  UsersIcon,
} from "lucide-react";
import { useState } from "react";
import {
  ProductTour,
  type TourStep,
} from "@/components/product-tour/product-tour";
import {
  CabinEmail,
  PICTURES,
  type Picture,
  pictureUrl,
} from "./parts/cabin-email";
import { ExampleApp } from "./parts/example-app";
import { ExampleButton, TourStart } from "./parts/example-button";
import { MediaClip } from "./parts/media-clip";

const FILES = "/examples/product-tour";

const LINKS = [
  {
    label: "Describe your pictures",
    href: "https://www.w3.org/WAI/tutorials/images/decision-tree/",
    icon: <ImageIcon />,
  },
  {
    label: "Write text that's easy to read",
    href: "https://www.w3.org/WAI/tips/writing/",
    icon: <TypeIcon />,
  },
];

const STEPS: TourStep[] = [
  {
    id: "video",
    title: "Your first email in 12 seconds",
    content: "Watch it now, or go on and try it yourself.",
    // Wider than the other steps, so people can see what happens.
    className: "w-130",
    media: (
      <video
        src={`${FILES}/first-email.mp4`}
        poster={`${FILES}/first-email.webp`}
        width={960}
        height={540}
        controls
        playsInline
        preload="none"
      >
        <track
          default
          kind="captions"
          srcLang="en"
          label="English"
          src={`${FILES}/first-email.vtt`}
        />
      </video>
    ),
  },
  {
    id: "pictures",
    target: "#email-pictures",
    title: "One wide picture is enough",
    media: (
      // biome-ignore lint/performance/noImgElement: a plain picture, so the example works in any app
      <img
        src={`${FILES}/wide-or-tall.webp`}
        alt="Two phones with the same email. On the first, a wide view of the cabin leaves room for the headline. On the second, a tall one fills the screen."
        width={960}
        height={480}
      />
    ),
    content: "People see your headline without scrolling.",
  },
  {
    id: "phone",
    target: "#email-size",
    title: "Check it on a phone",
    media: (
      <MediaClip
        src={`${FILES}/on-a-phone.mp4`}
        poster={`${FILES}/on-a-phone.webp`}
        label="The email gets narrow when you press Phone"
      />
    ),
    content: "Most people read their email there.",
  },
  {
    id: "links",
    target: "#email-send",
    title: "Before you send it",
    content: (
      <>
        <p>Two short reads that make every email better.</p>
        <ul className="mt-2 grid gap-1">
          {LINKS.map(({ label, href, icon }) => (
            <li key={href}>
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-11 items-center gap-2 [&_svg]:size-4"
              >
                {icon}
                {label}
                <ArrowUpRightIcon className="ms-auto" />
              </a>
            </li>
          ))}
        </ul>
      </>
    ),
  },
];

const NAV = [
  { label: "Emails", icon: <MailIcon /> },
  { label: "Readers", icon: <UsersIcon />, count: 248 },
  { label: "Replies", icon: <InboxIcon />, count: 3 },
];

/** An email app. Its tour shows a video, a picture, a short clip and links. */
export default function ProductTourPreview() {
  const [open, setOpen] = useState(false);
  const [picture, setPicture] = useState<Picture>(PICTURES[0]);
  const [headline, setHeadline] = useState("Winter is here");
  const [isPhone, setPhone] = useState(false);
  const [isSent, setSent] = useState(false);

  return (
    <ExampleApp
      name="Postbox"
      logo={<MailIcon />}
      nav={NAV}
      title="Cabin news"
      actions={
        <>
          <TourStart onClick={() => setOpen(true)} />
          <ExampleButton
            primary
            id="email-send"
            aria-disabled={isSent || undefined}
            onClick={() => setSent(true)}
          >
            <SendIcon aria-hidden="true" />
            {isSent ? "Sent" : "Send"}
          </ExampleButton>
        </>
      }
      className="bg-butterui-background"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <fieldset id="email-pictures" className="flex gap-1.5 rounded-lg">
          <legend className="sr-only">Picture</legend>
          {PICTURES.map((one) => (
            <button
              key={one.id}
              type="button"
              aria-label={one.alt}
              aria-pressed={one === picture}
              onClick={() => setPicture(one)}
              className="cursor-pointer rounded-md outline-offset-2 transition-[scale] active:scale-96 focus-visible:outline-2 focus-visible:outline-butterui-ring aria-pressed:ring-2 aria-pressed:ring-butterui-ring"
            >
              {/* biome-ignore lint/performance/noImgElement: a plain picture, so the example works in any app */}
              <img
                src={pictureUrl(one)}
                alt=""
                width={960}
                height={480}
                className="h-9 w-14 rounded-md object-cover pointer-coarse:h-11"
              />
            </button>
          ))}
        </fieldset>
        <fieldset id="email-size" className="flex gap-1 rounded-lg">
          <legend className="sr-only">Size</legend>
          <ExampleButton
            aria-pressed={!isPhone}
            onClick={() => setPhone(false)}
            className="px-2.5"
          >
            <MonitorIcon aria-hidden="true" />
            <span className="@max-lg:sr-only">Computer</span>
          </ExampleButton>
          <ExampleButton
            aria-pressed={isPhone}
            onClick={() => setPhone(true)}
            className="px-2.5"
          >
            <SmartphoneIcon aria-hidden="true" />
            <span className="@max-lg:sr-only">Phone</span>
          </ExampleButton>
        </fieldset>
      </div>
      <CabinEmail
        picture={picture}
        headline={headline}
        onHeadline={setHeadline}
        isPhone={isPhone}
      />
      <ProductTour steps={STEPS} open={open} onOpenChange={setOpen} />
    </ExampleApp>
  );
}
