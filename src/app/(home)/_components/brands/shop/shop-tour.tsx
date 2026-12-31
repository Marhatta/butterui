import { useRef } from "react";
import {
  ProductTour,
  type TourStep,
} from "@/components/product-tour/product-tour";
import type { ShopState } from "./use-shop";

/** Shows a new shop owner how to put a coffee on sale. */
export function ShopTour({ shop }: { shop: ShopState }) {
  const home = useRef<HTMLSpanElement>(null);
  // The page holds one shop for each brand, so each tour looks in its own.
  const part = (selector: string) => () =>
    home.current?.closest("[data-shop]")?.querySelector(selector) ?? null;

  const steps: TourStep[] = [
    {
      id: "name",
      target: part("input"),
      side: "right",
      title: "Name your coffee",
      content: "Start typing. A suggestion helps you finish it.",
      waitFor: "value",
    },
    {
      id: "preview",
      target: part('[data-tour="preview"]'),
      side: "left",
      title: "See what customers see",
      content: "The page changes while you type.",
    },
    {
      id: "publish",
      target: part('[data-tour="publish"]'),
      title: "Put it on sale",
      content: "You can change it again at any time.",
      waitFor: "click",
    },
  ];

  return (
    <>
      <span ref={home} hidden />
      <ProductTour
        steps={steps}
        open={shop.touring}
        onOpenChange={shop.setTouring}
        step={shop.tourStep}
        onStepChange={shop.setTourStep}
      />
    </>
  );
}
