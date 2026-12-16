import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";

export const alt = `${SITE_NAME}: ${SITE_TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/*
 * The picture shown when the site is shared. Next draws it from this file and
 * uses it for Open Graph and Twitter. CSS variables don't work here, so the
 * colours are the same values as in components/shared/tokens.css.
 */
const PAPER = "#f7f5f0";
const INK = "#1c1a16";

/** A still picture of the home page's butter. */
const readButter = async () =>
  `data:image/jpeg;base64,${(await readFile(join(process.cwd(), "src/app/_og/butter.jpg"))).toString("base64")}`;

/*
 * The fonts are Instrument Sans and Fraunces, the same as the site. They sit in
 * ./_og/fonts as small files (Latin letters only, from Google Fonts, SIL Open
 * Font License), so the image never depends on a download during the build.
 */
const readFont = (name: string) =>
  readFile(join(process.cwd(), "src/app/_og/fonts", name));

/** The real logo file, as a data address so the image can draw it. */
const readLogo = async () =>
  `data:image/svg+xml;base64,${(await readFile(join(process.cwd(), "public/logo/butterui-wordmark-light.svg"))).toString("base64")}`;

export default async function Image() {
  const [sans, serif, logo, butter] = await Promise.all([
    readFont("instrument-sans-600.woff"),
    readFont("fraunces-500.woff"),
    readLogo(),
    readButter(),
  ]);
  const fonts = [
    { name: "Instrument Sans", data: sans, weight: 600 as const },
    { name: "Fraunces", data: serif, weight: 500 as const },
  ];

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "84px 96px",
        color: INK,
      }}
    >
      {/* biome-ignore lint/performance/noImgElement: this is an image for Open Graph, not a page */}
      <img
        src={butter}
        width={1200}
        height={630}
        alt=""
        style={{ position: "absolute", top: 0, left: 0 }}
      />
      {/* On paper, so the logo's gold dot still shows. */}
      <div
        style={{
          display: "flex",
          alignSelf: "flex-start",
          padding: "22px 32px",
          borderRadius: 999,
          backgroundColor: PAPER,
        }}
      >
        {/* biome-ignore lint/performance/noImgElement: this is an image for Open Graph, not a page */}
        <img src={logo} width={200} height={43} alt="" />
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          fontFamily: "Fraunces",
          fontWeight: 500,
          fontSize: 104,
          lineHeight: 1,
          letterSpacing: "-0.04em",
        }}
      >
        <div style={{ display: "flex" }}>Small parts,</div>
        <div style={{ display: "flex" }}>finely made.</div>
      </div>
      <div
        style={{
          display: "flex",
          fontFamily: "Instrument Sans",
          fontWeight: 600,
          fontSize: 30,
          color: "#3a2a12",
        }}
      >
        Accessible React components you copy into your app.
      </div>
    </div>,
    { ...size, fonts },
  );
}
