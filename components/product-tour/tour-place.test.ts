import { expect, test } from "vitest";
import { placeCard } from "./tour-place";

const AREA = { left: 12, top: 12, right: 1188, bottom: 788 };
const CARD = { width: 360, height: 200 };
const at = (x: number, y: number, width = 100, height = 40) => ({
  x,
  y,
  width,
  height,
});
const place = (options: Partial<Parameters<typeof placeCard>[0]>) =>
  placeCard({
    box: null,
    cardSize: CARD,
    cardArea: AREA,
    isSheet: false,
    ...options,
  });

test("without a target it's in the middle", () => {
  expect(place({})).toEqual({ side: "center", x: 420, y: 300 });
});

test("it goes below the target, in line with its middle", () => {
  expect(place({ box: at(500, 100) })).toEqual({
    side: "bottom",
    x: 370,
    y: 154,
  });
});

test("it goes on the side the step asks for", () => {
  expect(place({ box: at(500, 300), preferredSide: "right" })).toMatchObject({
    side: "right",
    x: 614,
  });
});

test("it moves to the other side when there's no room", () => {
  expect(place({ box: at(500, 740) }).side).toBe("top");
  expect(place({ box: at(1080, 300), preferredSide: "right" }).side).toBe(
    "left",
  );
});

test("next to the edge it slides back onto the screen", () => {
  expect(place({ box: at(0, 100) }).x).toBe(12);
  expect(place({ box: at(1150, 100) }).x).toBe(1188 - 360);
});

test("it stays on its side while it fits, so it doesn't hop during a scroll", () => {
  expect(place({ box: at(500, 400), currentSide: "top" }).side).toBe("top");
  expect(place({ box: at(500, 100), currentSide: "top" }).side).toBe("bottom");
});

test("it sits on a target that fills the screen", () => {
  expect(place({ box: at(0, 0, 1200, 800) }).side).toBe("over");
});

test("a sheet is at the bottom, or at the top when it would cover the target", () => {
  const phone = {
    isSheet: true,
    cardArea: { left: 8, top: 8, right: 382, bottom: 772 },
    cardSize: { width: 374, height: 180 },
  };
  expect(place({ ...phone, box: at(20, 100) })).toMatchObject({
    side: "bottom",
    y: 592,
  });
  expect(place({ ...phone, box: at(20, 700) })).toMatchObject({
    side: "top",
    y: 8,
  });
  expect(place({ ...phone, box: at(0, 0, 390, 900) }).side).toBe("over");
});
