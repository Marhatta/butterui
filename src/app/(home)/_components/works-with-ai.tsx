import { Copy, FileText, MessageSquare } from "lucide-react";
import { Section, SectionHead } from "@/shell/section";
import { Dot } from "@/shell/type";
import { AiArt } from "./ai-art";
import styles from "./landing.module.css";

const ways = [
  {
    icon: Copy,
    title: "Copy page",
    body: "Every docs page copies as Markdown, with the full component code.",
  },
  {
    icon: MessageSquare,
    title: "Open in AI",
    body: "Open a docs page straight in ChatGPT or Claude and ask about it.",
  },
  {
    icon: FileText,
    title: "llms.txt",
    href: "/llms.txt",
    body: "A list of every page, for AI tools that read whole sites.",
  },
];

export function WorksWithAi() {
  return (
    <Section labelledBy="ai-title">
      <div className={styles.ai}>
        <div>
          <SectionHead
            layout="stacked"
            id="ai-title"
            title={
              <>
                Works with your AI assistant
                <Dot />
              </>
            }
          >
            Give your AI tool our docs, and it can add ButterUI components for
            you.
          </SectionHead>
          <ul className={styles.ways}>
            {ways.map((way) => (
              <li key={way.title}>
                <way.icon aria-hidden="true" className={styles.icon} />
                <div>
                  <h3>
                    {way.href ? (
                      <a
                        href={way.href}
                        className="underline underline-offset-4"
                      >
                        {way.title}
                      </a>
                    ) : (
                      way.title
                    )}
                  </h3>
                  <p>{way.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <AiArt />
      </div>
    </Section>
  );
}
