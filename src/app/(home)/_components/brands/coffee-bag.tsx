import styles from "./coffee-bag.module.css";
import { type Coffee, ROASTS } from "./shop-data";

/** A bag of coffee in the brand's color, with a label that follows the editor. */
export function CoffeeBag({ coffee }: { coffee: Coffee }) {
  const strength = ROASTS.indexOf(coffee.roast);

  return (
    <div className={styles.bag}>
      <svg viewBox="0 0 240 350" role="presentation">
        <path
          d="M20 12h200l2 34q4 140 12 280 1 20-18 20H24Q5 346 6 326 14 186 18 46Z"
          className={styles.paper}
        />
        {/* Light on the left fold, shade on the right one. */}
        <path
          d="M18 46Q14 186 6 326q-1 20 18 20h10Q30 200 38 46Z"
          className={styles.light}
        />
        <path
          d="M222 46q4 140 12 280 1 20-18 20h-22q12-150 4-300Z"
          className={styles.shade}
        />
        <path d="M20 12h200l2 34H18Z" className={styles.shade} />
        <path
          d="M20 20h200M20 27h201M19 34h202"
          className={styles.crimp}
          fill="none"
        />
        <circle cx="120" cy="66" r="7" className={styles.shade} />
        <circle cx="120" cy="66" r="2.5" className={styles.shade} />
      </svg>
      <div className={styles.label}>
        <Sunrise />
        <b>{coffee.name || "New coffee"}</b>
        <span className={styles.facts}>
          <span className={styles.roast}>
            {ROASTS.map((roast, index) => (
              <i key={roast} data-on={index <= strength || undefined} />
            ))}
          </span>
          {coffee.size}
        </span>
      </div>
    </div>
  );
}

/** The shop's mark. */
export function Sunrise() {
  return (
    <svg viewBox="0 0 48 28" role="presentation" className={styles.mark}>
      <path d="M12 26a12 12 0 0 1 24 0Z" fill="currentcolor" />
      <path
        d="M2 26h5M41 26h5M24 3v6M8 10l4 4M40 10l-4 4"
        fill="none"
        stroke="currentcolor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
