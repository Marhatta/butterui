import { asMarkdown } from "fumadocs-core/server";
import { Accordion } from "fumadocs-ui/components/accordion";
import { questions } from "@/lib/questions";
import { Accordions } from "./accordions";

/** The questions from the home page, as an accordion. */
export function Questions() {
  // In the Markdown copy for AI tools, write them out as text.
  if (asMarkdown()) {
    return questions
      .map(({ question, answer }) => `### ${question}\n\n${answer}`)
      .join("\n\n");
  }

  return (
    <Accordions type="single">
      {questions.map(({ question, answer }) => (
        <Accordion key={question} title={question}>
          {answer}
        </Accordion>
      ))}
    </Accordions>
  );
}
