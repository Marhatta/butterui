import {
  type ChangelogEntry,
  ChangelogTag,
} from "@/components/changelog-widget/changelog-widget";
import type { Entry } from "./_entries";

const TAG_COLORS: Record<Entry["tag"], string> = {
  Component: "text-butterui-accent",
  Improvement: "text-butterui-success",
};

/** One of our entries, as the changelog component wants it. */
export function toUpdate({ tag, image, ...entry }: Entry): ChangelogEntry {
  return {
    ...entry,
    tag: <ChangelogTag className={TAG_COLORS[tag]}>{tag}</ChangelogTag>,
    image: image && {
      ...image,
      srcSet: `${sized(image.src, 400)} 400w, ${sized(image.src, 800)} 800w, ${image.src} 1600w`,
    },
  };
}

const sized = (src: string, width: number) =>
  src.replace(".webp", `-${width}.webp`);
