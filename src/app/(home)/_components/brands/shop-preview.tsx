import { CoffeeBag, Sunrise } from "./coffee-bag";
import { type Coffee, PRICES } from "./shop-data";
import styles from "./shop-preview.module.css";

/** The shop page as customers see it. The editor beside it says the same in words. */
export function ShopPreview({ coffee }: { coffee: Coffee }) {
  return (
    <div aria-hidden className={styles.page}>
      <div className={styles.bar}>
        <Sunrise />
        <b>Slow Morning</b>
        <span>Coffee</span>
        <span>Gear</span>
        <span>Visit us</span>
      </div>
      <div className={styles.stage}>
        <CoffeeBag coffee={coffee} />
      </div>
      <div className={styles.words}>
        <p className={styles.name}>{coffee.name || "New coffee"}</p>
        <p className={styles.price}>
          {PRICES[coffee.size]} <span>{coffee.size}</span>
        </p>
        <p className={styles.description}>{coffee.description}</p>
      </div>
    </div>
  );
}
