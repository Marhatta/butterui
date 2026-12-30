import { AutosaveField } from "@/components/autosave-field/autosave-field";
import { GhostField } from "@/components/ghost-field/ghost-field";
import styles from "./shop.module.css";
import { ShopChoice } from "./shop-choice";
import { NAMES, PRICES, ROASTS } from "./shop-data";
import type { ShopState } from "./use-shop";

/** The product's details. */
export function ShopEditor({ shop }: { shop: ShopState }) {
  const { coffee, edit } = shop;

  return (
    <div className={styles.editor}>
      <GhostField
        label="Name"
        value={coffee.name}
        onChange={(event) => edit({ name: event.target.value })}
        suggestion={
          coffee.name
            ? NAMES.find((name) =>
                name.toLowerCase().startsWith(coffee.name.toLowerCase()),
              )
            : undefined
        }
        placeholder="Morning blend"
        autoComplete="off"
        maxLength={30}
      />
      <AutosaveField
        multiline
        label="Description"
        rows={4}
        maxLength={160}
        value={coffee.description}
        onChange={(event) => edit({ description: event.target.value })}
        status={shop.saving}
        onSave={shop.save}
      />
      <ShopChoice
        label="Roast"
        options={ROASTS}
        value={coffee.roast}
        onChange={(roast) => edit({ roast })}
      />
      <ShopChoice
        label="Bag size"
        options={Object.keys(PRICES)}
        value={coffee.size}
        onChange={(size) => edit({ size })}
      />
    </div>
  );
}
