// Checks the async button lab page in a real browser. Start `pnpm dev`, then run
// `pnpm check:browser`. Uses the Google Chrome on your computer, hidden.
import { createRequire } from "node:module";
import { chromium } from "playwright-core";

const PAGE = "http://localhost:3000/lab/async-button";
const axePath = createRequire(import.meta.url).resolve("axe-core/axe.min.js");

let failures = 0;
function check(name, passed, detail = "") {
  if (!passed) failures++;
  console.log(
    `${passed ? "PASS" : "FAIL"}  ${name}${passed ? "" : `  ${detail}`}`,
  );
}

try {
  await fetch(PAGE);
} catch {
  console.error(`Nothing is running at ${PAGE}. Start it with: pnpm dev`);
  process.exit(1);
}

const browser = await chromium.launch({ channel: "chrome" });
const pageErrors = [];

async function open(options = {}) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("console", (message) => {
    // Hydration and React errors. Missing files and library notices are not ours.
    const text = message.text();
    if (message.type() === "error" && !text.startsWith("Failed to load")) {
      pageErrors.push(text.slice(0, 200));
    }
  });
  await page.goto(PAGE, { waitUntil: "networkidle" });
  return page;
}

const tryButton = (page) => page.locator("section").first().locator("button");

// Phone, tablet and desktop, in light and dark
for (const width of [320, 768, 1280]) {
  const page = await open({ viewport: { width, height: 800 } });
  await page.addScriptTag({ path: axePath });

  for (const theme of ["light", "dark"]) {
    if (theme === "dark") await page.getByLabel("Dark").check();
    await page.waitForTimeout(300);
    const where = `${width}px ${theme}:`;

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    );
    check(`${where} fits the screen`, overflow <= 0, `${overflow}px too wide`);

    // 3px above and 2px below a 36px button must still count as the button.
    const smallTargets = await page.evaluate(
      () =>
        [...document.querySelectorAll("section button")].filter((button) => {
          button.scrollIntoView({ block: "center" });
          const box = button.getBoundingClientRect();
          const x = box.x + box.width / 2;
          return [box.y - 3, box.bottom + 2].some(
            (y) => document.elementFromPoint(x, y) !== button,
          );
        }).length,
    );
    check(
      `${where} tap areas are 44px`,
      smallTargets === 0,
      `${smallTargets} small`,
    );

    const problems = await page.evaluate(async () => {
      const root = document.querySelector("section").parentElement;
      const { violations } = await window.axe.run(root, {
        runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"],
      });
      return violations.map((violation) => violation.id);
    });
    check(
      `${where} accessibility (axe)`,
      problems.length === 0,
      problems.join(", "),
    );
  }
  await page.context().close();
}

{
  const page = await open();
  const button = tryButton(page);
  const width = () => button.evaluate((el) => el.getBoundingClientRect().width);

  // Two checkboxes come first, so the third Tab reaches the button.
  for (let i = 0; i < 3; i++) await page.keyboard.press("Tab");
  const outline = await button.evaluate(
    (el) => el === document.activeElement && getComputedStyle(el).outlineStyle,
  );
  check(
    "keyboard: Tab shows a focus outline",
    outline === "solid",
    `${outline}`,
  );

  const before = await width();
  await page.keyboard.down("Enter");
  await page.waitForTimeout(250);
  await page.keyboard.up("Enter");
  await page.waitForTimeout(500);
  const focused = await button.evaluate((el) => el === document.activeElement);
  check("keyboard: focus stays while working", focused);
  await page.waitForTimeout(3800);
  check(
    "keyboard: the button springs back after Enter",
    Math.abs((await width()) - before) < 0.1,
  );

  await page.getByLabel("Make it fail").check();
  const start = (await button.boundingBox()).x;
  // Watched from inside the page, so the short shake is never missed.
  const positions = await button.evaluate(async (el, start) => {
    const seen = [];
    let until;
    el.click();
    while (!until || performance.now() < until) {
      await new Promise(requestAnimationFrame);
      if (el.dataset.status !== "error") continue;
      until ??= performance.now() + 700;
      seen.push(el.getBoundingClientRect().x - start);
    }
    return seen;
  }, start);
  check(
    "error: shakes left and right, then stops",
    Math.min(...positions) < -2 &&
      Math.max(...positions) > 2 &&
      Math.abs(positions.at(-1)) < 0.5,
  );
  await page.context().close();
}

{
  const page = await open({ reducedMotion: "reduce" });
  const button = tryButton(page);
  const spinner = await page
    .locator('figure button[data-status="pending"] svg')
    .first()
    .evaluate((el) => getComputedStyle(el).animationName);
  check(
    "reduced motion: spinner fades instead of spinning",
    spinner === "pulse",
    spinner,
  );

  await page.getByLabel("Make it fail").check();
  const start = (await button.boundingBox()).x;
  await button.click();
  await page.waitForTimeout(1700);
  check("reduced motion: no shake", (await button.boundingBox()).x === start);
  await page.context().close();
}

{
  const page = await open({ forcedColors: "active" });
  const border = await page
    .locator("figure button")
    .first()
    .evaluate((el) => getComputedStyle(el).borderTopWidth);
  check("high contrast: the button has a border", border === "1px", border);
  await page.context().close();
}

{
  const page = await open();
  await page.addStyleTag({
    content: ":root { --butterui-primary: rgb(29, 78, 216); }",
  });
  await page.waitForTimeout(300);
  const fill = await tryButton(page).evaluate(
    (el) => getComputedStyle(el).backgroundColor,
  );
  check(
    "colors: changing the token changes the button",
    fill === "rgb(29, 78, 216)",
    fill,
  );
  await page.context().close();
}

check(
  "no errors in the browser console",
  pageErrors.length === 0,
  [...new Set(pageErrors)].join(" | "),
);
await browser.close();

console.log(
  failures ? `\n${failures} check(s) failed.` : "\nAll checks passed.",
);
process.exit(failures ? 1 : 0);
