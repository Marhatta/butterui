import { questions } from "@/lib/questions";
import { CONTACT_EMAIL } from "@/site/links-data";
import { MailLink } from "@/site/mail-link";
import { Section, SectionHead } from "@/site/section";
import { Dot } from "@/site/type";
import styles from "./landing.module.css";

/** Common questions. */
export function Faq() {
  return (
    <Section labelledBy="faq-title">
      <SectionHead
        id="faq-title"
        title={
          <>
            Good to know
            <Dot />
          </>
        }
      >
        Something else on your mind? Email <MailLink email={CONTACT_EMAIL} />.
      </SectionHead>
      <div className={styles.faq}>
        {questions.map(({ question, answer }) => (
          <details key={question}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}
