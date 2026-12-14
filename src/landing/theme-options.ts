/*
 * Choices for the theme panel on the landing page. These are sample brand
 * colours that people might pick, so they are plain values, not tokens.
 * Gold is ButterUI's own, so it leaves the tokens as they are.
 *
 * Every pair was checked for WCAG AA contrast (4.5:1): text on the fill, and
 * the fill used as text on the page, in light and in dark.
 */
export type Swatch = {
  name: string;
  light?: { fill: string; text: string };
  /** Brighter values, because dark pages need lighter colours to be readable. */
  dark?: { fill: string; text: string };
};

export const swatches: Swatch[] = [
  { name: "Gold" },
  {
    name: "Blue",
    light: { fill: "#2f5bd3", text: "#ffffff" },
    dark: { fill: "#8aa8ff", text: "#0c0c0b" },
  },
  {
    name: "Green",
    light: { fill: "#17724b", text: "#ffffff" },
    dark: { fill: "#6fd3a4", text: "#0c0c0b" },
  },
  {
    name: "Orange",
    light: { fill: "#b23a08", text: "#ffffff" },
    dark: { fill: "#ff9a66", text: "#0c0c0b" },
  },
  {
    name: "Violet",
    light: { fill: "#6d28d9", text: "#ffffff" },
    dark: { fill: "#b79bff", text: "#0c0c0b" },
  },
];

export const corners = [
  { name: "Square", radius: "0.125rem" },
  { name: "Soft", radius: "0.5rem" },
  { name: "Round", radius: "1.25rem" },
];

export const modes = ["Light", "Dark"] as const;
export type Mode = (typeof modes)[number];

function block(selector: string, values: { fill: string; text: string }) {
  return `${selector} {
  --butterui-primary: ${values.fill};
  --butterui-primary-foreground: ${values.text};
  --butterui-accent: ${values.fill};
  --butterui-accent-fill: ${values.fill};
}`;
}

/** The CSS someone would paste to get the theme they picked. */
export function themeCss(swatch: Swatch, radius: string) {
  const parts = [`:root {\n  --butterui-radius: ${radius};\n}`];
  if (swatch.light) parts.push(block(":root", swatch.light));
  if (swatch.dark) parts.push(block(".dark", swatch.dark));
  return parts.join("\n\n");
}

/** The colour values that apply for the chosen mode, or none for gold. */
export function modeColors(swatch: Swatch, mode: Mode) {
  return mode === "Dark" ? swatch.dark : swatch.light;
}
