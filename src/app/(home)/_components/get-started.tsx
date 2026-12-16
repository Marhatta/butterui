import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { COMPONENTS_URL, START_URL, THEMING_URL } from "@/shell/links-data";
import { Section, SectionHead } from "@/shell/section";
import { Dot } from "@/shell/type";
import styles from "./landing.module.css";

const links = [
  { href: START_URL, title: "Installation", body: "Set up your project once." },
  {
    href: COMPONENTS_URL,
    title: "Components",
    body: "Browse every component.",
  },
  { href: THEMING_URL, title: "Theming", body: "Set your colors and corners." },
];

export function GetStarted() {
  return (
    <Section labelledBy="next-title" className={styles.closing}>
      <SectionHead
        layout="centered"
        id="next-title"
        title={
          <>
            Get started
            <Dot />
          </>
        }
      >
        No account or build plugin. A few minutes the first time.
      </SectionHead>
      <ul className={styles.next}>
        {links.map((link) => (
          <li key={link.title}>
            <Link href={link.href}>
              <strong>
                {link.title}
                <ArrowRight aria-hidden="true" />
              </strong>
              <span>{link.body}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
