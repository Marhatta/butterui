import { Accordion } from "fumadocs-ui/components/accordion";
import { CodeBlock, Pre } from "fumadocs-ui/components/codeblock";
import { File, Files, Folder } from "fumadocs-ui/components/files";
import { Step, Steps } from "fumadocs-ui/components/steps";
import { TypeTable } from "fumadocs-ui/components/type-table";
import defaultComponents from "fumadocs-ui/mdx";
import type { MDXComponents } from "mdx/types";
import type { ComponentProps } from "react";
import { Accordions } from "./accordions";
import { Tab, Tabs } from "./tabs";

/** Code written in a page is short enough to show whole, so no line hides below a scroll. */
function PageCode({ ref: _ref, ...props }: ComponentProps<"pre">) {
  return (
    <CodeBlock {...props} viewportProps={{ className: "max-h-none" }}>
      <Pre>{props.children}</Pre>
    </CodeBlock>
  );
}

/** The components every docs page can use without importing them. */
export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultComponents,
    Accordion,
    Accordions,
    File,
    Files,
    Folder,
    Step,
    Steps,
    Tab,
    Tabs,
    TypeTable,
    pre: PageCode,
    ...components,
  } satisfies MDXComponents;
}
