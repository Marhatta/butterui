import { type MotionStyle, type MotionValue, motion } from "motion/react";
import dynamic from "next/dynamic";
import { THEMING_URL } from "@/lib/urls";
import { cn } from "@/lib/utils";
import { TextLink } from "@/shell/links";
import site from "@/shell/site.module.css";
import landing from "../landing.module.css";
import styles from "./brands.module.css";
import type { Brand } from "./brands-data";
import type { ShopState } from "./shop/use-shop";

// Loaded after the page. Its box has a fixed height, so nothing moves.
const ShopApp = dynamic(() => import("./shop/shop-app"), { ssr: false });

/** The whole scene in one brand. Each layer slides over the one before it. */
export function BrandLayer({
  brand,
  wipe,
  active,
  shop,
}: {
  brand: Brand;
  /** How much of the layer shows, from 0 to 1. */
  wipe: MotionValue<number>;
  /** Only one layer at a time can be used, or read by a screen reader. */
  active: boolean;
  shop: ShopState;
}) {
  return (
    <motion.div
      inert={!active}
      data-brand={brand.id}
      className={cn(
        brand.id === "forest" ? "dark" : "light",
        styles.layer,
        styles[brand.id],
      )}
      style={{ "--wipe": wipe } as MotionStyle}
    >
      <div className={cn(site.wrap, styles.content)}>
        <div className={styles.head}>
          <div>
            <h2 className={landing.title}>It takes on your brand</h2>
            <p>
              Change a few tokens, and every part follows.{" "}
              <TextLink href={THEMING_URL}>Theming</TextLink>
            </p>
          </div>
          <pre className={styles.tokens}>
            <code>
              {`--butterui-primary: ${brand.primary};\n--butterui-surface: ${brand.surface};\n--butterui-radius: ${brand.radius};`}
            </code>
          </pre>
        </div>
        <ShopApp shop={shop} active={active} />
      </div>
    </motion.div>
  );
}
