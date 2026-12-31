"use client";

import {
  ApertureIcon,
  CropIcon,
  ImagesIcon,
  SlidersHorizontalIcon,
} from "lucide-react";
import { useState } from "react";
import {
  ProductTour,
  type TourStep,
} from "@/components/product-tour/product-tour";
import { ExampleApp } from "./parts/example-app";
import { ExampleButton, TourStart } from "./parts/example-button";
import { Photo } from "./parts/photo";

const STEPS: TourStep[] = [
  {
    id: "light",
    target: "#photo-light",
    side: "top",
    title: "Make it brighter",
    content: "Go on, move it. The tour can wait.",
  },
  {
    id: "warmth",
    target: "#photo-warmth",
    side: "top",
    title: "Add some evening sun",
    content: "A little goes a long way.",
  },
  {
    id: "reset",
    target: "#photo-reset",
    title: "Too much?",
    content: "This brings back the photo you started with.",
  },
];

const NAV = [
  { label: "Photos", icon: <ImagesIcon /> },
  { label: "Adjust", icon: <SlidersHorizontalIcon /> },
  { label: "Crop", icon: <CropIcon /> },
];

/** Without focus mode: no dark page, and everything still works. */
export default function ProductTourPageStaysUsable() {
  const [open, setOpen] = useState(false);
  const [light, setLight] = useState(80);
  const [warmth, setWarmth] = useState(0);

  return (
    <ExampleApp
      name="Darkroom"
      logo={<ApertureIcon />}
      nav={NAV}
      current={1}
      title="Lake, 6:40 PM"
      actions={
        <>
          <TourStart onClick={() => setOpen(true)} />
          <ExampleButton
            id="photo-reset"
            onClick={() => {
              setLight(80);
              setWarmth(0);
            }}
          >
            Reset
          </ExampleButton>
        </>
      }
    >
      <Photo light={light} warmth={warmth} />
      <div className="mt-4 grid gap-x-6 gap-y-2 @md:grid-cols-2">
        <Slider
          id="photo-light"
          label="Light"
          min={50}
          max={140}
          value={light}
          onChange={setLight}
        />
        <Slider
          id="photo-warmth"
          label="Warmth"
          min={0}
          max={70}
          value={warmth}
          onChange={setWarmth}
        />
      </div>
      <ProductTour
        steps={STEPS}
        open={open}
        onOpenChange={setOpen}
        focusMode={false}
      />
    </ExampleApp>
  );
}

function Slider({
  id,
  label,
  min,
  max,
  value,
  onChange,
}: {
  id: string;
  label: string;
  min: number;
  max: number;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label id={id} className="grid gap-1 rounded-md px-1 py-1.5">
      <span className="flex justify-between font-medium">
        {label}
        <span className="text-butterui-muted tabular-nums">{value}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-6 w-full cursor-pointer accent-butterui-accent pointer-coarse:h-11"
      />
    </label>
  );
}
