import { questions } from "@/lib/questions";
import { CONTACT_EMAIL } from "@/shell/links-data";
import { MailLink } from "@/shell/mail-link";
import styles from "./landing.module.css";

/** Common questions. */
export function Faq() {
  return (
    <section
      aria-labelledby="faq-title"
      className={`${styles.section} ${styles.split}`}
    >
      <div>
        <h2 id="faq-title" className={styles.title}>
          Questions
        </h2>
        <p className="mt-3 text-butterui-muted">
          Something else? <MailLink email={CONTACT_EMAIL} />
        </p>
      </div>
      <div className={styles.faq}>
        {questions.map(({ question, answer }) => (
          <details key={question}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
