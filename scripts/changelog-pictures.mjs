// Takes the pictures for the changelog, in the three sizes it needs. It uses Chrome.
//
//   1. Add a scene to src/app/lab/changelog-pictures/scenes.tsx
//   2. pnpm dev
//   3. node scripts/changelog-pictures.mjs dock     (no name takes them all)
//
// The whole component sits in the middle of a 16:9 box, with free space around
// it. So the picture is easy to read in the small panel and on the page.
import { writeFile } from "node:fs/promises";
import { chromium } from "playwright";

const PAGE = `${process.env.URL ?? "http://localhost:3000"}/lab/changelog-pictures`;
const ALL = [
  "changelog-widget",
  "product-tour",
  "notification-inbox",
  "follow-tail",
  "dock",
  "task-tray",
];
const WIDTHS = [1600, 800, 400];

// The component fills at most this part of the box.
const MOST_WIDTH = 0.72;
const MOST_HEIGHT = 0.8;

const openPanel = (page) => page.locator("[data-part] button").first().click();

/** What to do before the picture is taken. */
const prepare = {
  "changelog-widget": openPanel,
  "notification-inbox": async (page) => {
    await openPanel(page);
    await page.waitForTimeout(600);
    // The inbox is always tall. Here it ends after its rows.
    await page.evaluate(() => {
      let panel = document.querySelector('[class*="pb-18"]');
      panel.style.paddingBottom = "8px";
      while (getComputedStyle(panel).boxShadow === "none")
        panel = panel.parentElement;
      panel.style.height = "320px";
    });
  },
  "follow-tail": async (page) => {
    await page.locator("[data-part]").hover();
    await page.mouse.wheel(0, -60);
    await page.waitForTimeout(500);
    await page.evaluate(() => dispatchEvent(new Event("add-row")));
    await page.mouse.move(5, 5);
  },
  dock: async (page) => {
    const item = page.getByRole("button", { name: "Calendar" });
    const box = await item.boundingBox();
    const y = box.y + box.height / 2;
    await page.mouse.move(box.x + 5, y);
    await page.mouse.move(box.x + box.width / 2, y, { steps: 5 });
  },
};

/** The box around the component and what it opened. */
const measure = (page, name) =>
  page.evaluate(
    ([name, mostWidth, mostHeight]) => {
      const boxes = [...document.querySelectorAll("[data-part], [role=dialog]")]
        .map((element) => element.getBoundingClientRect())
        .filter(({ width }) => width && width < 900);
      const left = Math.min(...boxes.map((box) => box.left));
      const right = Math.max(...boxes.map((box) => box.right));
      const bottom = Math.max(...boxes.map((box) => box.bottom));
      let top = Math.min(...boxes.map((box) => box.top));
      // The dock's name bubble sits above it.
      if (name === "dock") top -= 34;

      const width = Math.max(
        (right - left) / mostWidth,
        ((bottom - top) / mostHeight) * (16 / 9),
      );
      const height = (width * 9) / 16;
      return {
        x: (left + right - width) / 2,
        y: (top + bottom - height) / 2,
        width,
        height,
      };
    },
    [name, MOST_WIDTH, MOST_HEIGHT],
  );

/** Opens the scene and gets it ready. Returns the page and where to cut. */
async function open(browser, name, scale) {
  const page = await browser.newPage({
    viewport: { width: 1400, height: 1000 },
    deviceScaleFactor: scale,
  });
  await page.goto(`${PAGE}#${name}`);
  await page.addStyleTag({
    content:
      "nextjs-portal{display:none}:focus-visible{outline:none!important}",
  });
  await page.waitForSelector("canvas[data-ready]");
  await page.waitForTimeout(2000);
  await prepare[name]?.(page);
  await page.waitForTimeout(1500);
  return { page, clip: await measure(page, name) };
}

/** Halves the picture until it has the width, which keeps small text sharp. */
const toWebp = (page, png, width) =>
  page.evaluate(
    async ([png, width]) => {
      let picture = await createImageBitmap(
        await (await fetch(`data:image/png;base64,${png}`)).blob(),
      );
      let canvas;
      let size = width;
      while (size * 2 < picture.width - 10) size *= 2;
      for (; size >= width; size /= 2) {
        canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = (size * 9) / 16;
        const paint = canvas.getContext("2d");
        paint.imageSmoothingQuality = "high";
        paint.drawImage(picture, 0, 0, canvas.width, canvas.height);
        picture = canvas;
      }
      return canvas.toDataURL("image/webp", 0.94).split(",")[1];
    },
    [png, width],
  );

async function take(browser, name) {
  const first = await open(browser, name, 1);
  const { clip } = first;
  await first.page.close();

  const { page } = await open(browser, name, 3200 / clip.width);
  await page.evaluate((clip) => {
    const { style } = document.querySelector("canvas");
    style.inset = "auto";
    style.left = `${clip.x - 1}px`;
    style.top = `${clip.y - 1}px`;
    style.width = `${clip.width + 2}px`;
    style.height = `${clip.height + 2}px`;
  }, clip);
  const png = (await page.screenshot({ clip })).toString("base64");
  await page.goto("about:blank");

  for (const width of WIDTHS) {
    const end = width === 1600 ? "" : `-${width}`;
    await writeFile(
      `public/changelog/${name}${end}.webp`,
      Buffer.from(await toWebp(page, png, width), "base64"),
    );
  }
  console.log(`${name} is done`);
}

const browser = await chromium.launch({ channel: "chrome" });
const names = process.argv.slice(2);
await Promise.all(
  (names.length ? names : ALL).map((name) => take(browser, name)),
);
await browser.close();
