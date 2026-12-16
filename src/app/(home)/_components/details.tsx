import {
  Keyboard,
  ListChecks,
  type LucideIcon,
  Plug,
  Spline,
} from "lucide-react";
import { Section, SectionHead } from "@/shell/section";
import { Dot } from "@/shell/type";
import styles from "./landing.module.css";

type Detail = { title: string; body: string; icon: LucideIcon };

const details: Detail[] = [
  {
    title: "Accessible",
    body: "Keyboard, screen readers and visible focus. Built to WCAG 2.2 AA.",
    icon: Keyboard,
  },
  {
    title: "Complete",
    body: "Errors, long content, slow networks and double clicks.",
    icon: ListChecks,
  },
  {
    title: "Motion with a purpose",
    body: "It shows what changed, and fades when you ask for less.",
    icon: Spline,
  },
  {
    title: "Your app stays in charge",
    body: "Components show the state. Your code does the work.",
    icon: Plug,
  },
];

function Row({ title, body, icon: Icon }: Detail) {
  return (
    <li>
      <Icon aria-hidden="true" />
      <h3>{title}</h3>
      <p>{body}</p>
    </li>
  );
}

export function Details() {
  return (
    <Section labelledBy="details-title">
      <div className={styles.split}>
        <div>
          <SectionHead
            layout="stacked"
            id="details-title"
            title={
              <>
                The details, already done
                <Dot />
              </>
            }
          >
            Every component handles these, so you don’t have to.
          </SectionHead>
        </div>
        <ul className={styles.rows}>
          {details.map((detail) => (
            <Row key={detail.title} {...detail} />
          ))}
        </ul>
      </div>
    </Section>
  );
}
