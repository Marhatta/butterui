/** The pictures people can pick for the email in the main example. */
export const PICTURES = [
  { id: "snow", alt: "A cabin in the snow on a bright morning" },
  { id: "evening", alt: "A cabin on a green hill at sunset" },
  { id: "night", alt: "A cabin with lit windows under the northern lights" },
] as const;

export type Picture = (typeof PICTURES)[number];

export const pictureUrl = ({ id }: Picture) =>
  `/examples/product-tour/cabin-${id}.webp`;

/** The email in the main example. On a phone it's narrow, like the real one. */
export function CabinEmail({
  picture,
  headline,
  onHeadline,
  isPhone,
}: {
  picture: Picture;
  headline: string;
  onHeadline: (headline: string) => void;
  isPhone: boolean;
}) {
  return (
    <article
      className={`mx-auto overflow-hidden border border-butterui-border bg-butterui-surface shadow-md ${isPhone ? "max-w-56 rounded-3xl" : "max-w-md rounded-lg"}`}
    >
      {/* biome-ignore lint/performance/noImgElement: a plain picture, so the example works in any app */}
      <img
        src={pictureUrl(picture)}
        alt={picture.alt}
        width={960}
        height={480}
        className={`w-full object-cover ${isPhone ? "h-32" : "h-40"}`}
      />
      <div className="grid justify-items-start gap-2 p-4">
        <input
          aria-label="Headline"
          value={headline}
          onChange={(event) => onHeadline(event.target.value)}
          className="-mx-1.5 w-[calc(100%+0.75rem)] rounded-md px-1.5 py-0.5 font-semibold text-lg hover:bg-butterui-raised focus-visible:outline-2 focus-visible:outline-butterui-ring"
        />
        <p className="text-butterui-muted">
          Three cabins just opened for the winter. Book two nights, and the
          third one is on us.
        </p>
        <span className="mt-1 rounded-full bg-butterui-primary px-3.5 py-1.5 font-medium text-butterui-primary-foreground text-xs">
          See the cabins
        </span>
      </div>
    </article>
  );
}
