import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { COMPONENTS_URL, START_URL, THEMING_URL } from "@/shell/links-data";
import site from "@/shell/site.module.css";
import { ButterCanvas } from "./butter-canvas";
import styles from "./ending.module.css";

const links = [
  { href: START_URL, title: "Installation", body: "Set up your project once." },
  { href: COMPONENTS_URL, title: "Components", body: "Try every one, live." },
  { href: THEMING_URL, title: "Theming", body: "Set your colors and corners." },
];

/** The end of the page: back on the butter, with the three places to go next. */
export function Ending() {
  return (
    <section
      aria-labelledby="ending-title"
      className={cn("light", site.gold, styles.ending)}
    >
      <ButterCanvas />
      <div className={cn(site.wrap, styles.content)}>
        <h2 id="ending-title" className={cn("font-heading", styles.title)}>
          Start with one
        </h2>
        <ul className={styles.links}>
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
      </div>
    </section>
  );
}
