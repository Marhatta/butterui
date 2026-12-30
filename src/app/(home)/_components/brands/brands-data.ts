/** The looks the app takes on, in order. Their tokens are in brands.module.css. */
export const BRANDS = [
  { id: "butter", primary: "#e6ad14", surface: "#fffefb", radius: "0.5rem" },
  { id: "harbor", primary: "#2f5bea", surface: "#ffffff", radius: "0.25rem" },
  { id: "forest", primary: "#c6f24e", surface: "#0f2a1e", radius: "0.875rem" },
  { id: "coral", primary: "#b3123f", surface: "#fff8f4", radius: "1.25rem" },
] as const;

export type Brand = (typeof BRANDS)[number];
