import type { ComponentType } from "react";
import {
  ChatGPTIcon,
  ClaudeIcon,
  CursorIcon,
  GeminiIcon,
  PerplexityIcon,
} from "./ai-icons";

type AiLink = {
  name: string;
  icon: ComponentType;
  /** Where the AI opens. `question` is already safe to put in a link. */
  href: (question: string) => string;
  /** For an AI that can't take a question from a link. People paste it instead. */
  copyFirst?: boolean;
};

/** The AIs in the docs "Open" menu, in order. Add one here. */
export const AI_LINKS: AiLink[] = [
  {
    name: "ChatGPT",
    icon: ChatGPTIcon,
    href: (question) => `https://chatgpt.com/?hints=search&prompt=${question}`,
  },
  {
    name: "Claude",
    icon: ClaudeIcon,
    href: (question) => `https://claude.ai/new?q=${question}`,
  },
  {
    name: "Gemini",
    icon: GeminiIcon,
    href: () => "https://gemini.google.com/app",
    copyFirst: true,
  },
  {
    name: "Perplexity",
    icon: PerplexityIcon,
    href: (question) => `https://www.perplexity.ai/search?q=${question}`,
  },
  {
    name: "Cursor",
    icon: CursorIcon,
    href: (question) => `https://cursor.com/link/prompt?text=${question}`,
  },
];
