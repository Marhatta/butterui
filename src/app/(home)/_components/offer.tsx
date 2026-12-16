import { Section, SectionHead } from "@/shell/section";
import { Dot } from "@/shell/type";
import styles from "./landing.module.css";

const offers = [
  {
    title: "Complete components",
    body: "Each one solves a whole problem, with the details already done.",
  },
  {
    title: "Copied, not installed",
    body: "No package. Copy it from the docs or ask your AI assistant. The files go into your components folder, yours to change.",
  },
  {
    title: "Works in any React app",
    body: "React 18 or 19 with Tailwind CSS 4: Vite, Next.js, React Router or your own setup.",
  },
];

export function Offer() {
  return (
    <Section labelledBy="offer-title">
      <SectionHead
        id="offer-title"
        title={
          <>
            Components that are finished, and yours
            <Dot />
          </>
        }
      >
        Not a set of building blocks. Set up once, with a few small packages and
        our CSS variables.
      </SectionHead>
      <ul className={styles.columns}>
        {offers.map((offer, index) => (
          <li key={offer.title}>
            <span aria-hidden="true" className={styles.number}>
              0{index + 1}
            </span>
            <h3 className="font-heading">{offer.title}</h3>
            <p>{offer.body}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
