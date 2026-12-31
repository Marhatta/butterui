import styles from "./facts.module.css";

/** What a team checks before it says yes. True for every component. */
const FACTS = [
  {
    name: "MIT license",
    detail: "Free, also in client work and paid products.",
  },
  {
    name: "React 18 and 19",
    detail: "Tested on both, in a real browser. Styled with Tailwind CSS 4.",
  },
  {
    name: "Accessible",
    detail: "Made for keyboards and screen readers, to WCAG 2.2 AA.",
  },
  {
    name: "Fits what you have",
    detail: "Keep your UI kit. ButterUI works next to it.",
  },
];

export function Facts() {
  return (
    <dl className={styles.facts}>
      {FACTS.map(({ name, detail }) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>{detail}</dd>
        </div>
      ))}
    </dl>
  );
}
