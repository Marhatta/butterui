import {
  CheckIcon,
  LoaderCircleIcon,
  type LucideIcon,
  XIcon,
} from "lucide-react";
import type { ComponentPropsWithoutRef } from "react";

export type Step = {
  icon: LucideIcon;
  title: string;
  running: boolean;
  /** What it says once it's done. */
  result: string;
  failed?: boolean;
  /** Lines of a file or a command. "+" is an added line, "-" a removed one. */
  lines?: string[];
};

type AgentStepProps = ComponentPropsWithoutRef<"div"> & { step: Step };

/** One thing the agent does, such as reading a file or running the tests. */
export function AgentStep({ step, ...props }: AgentStepProps) {
  return (
    <div
      {...props}
      className="overflow-hidden rounded-lg border border-butterui-border"
    >
      <div className="flex min-h-10 items-center gap-2.5 px-3">
        <step.icon
          aria-hidden
          className="size-4 shrink-0 text-butterui-muted"
        />
        <span className="min-w-0 flex-1 truncate font-medium">
          {step.title}
        </span>
        {step.running ? (
          <LoaderCircleIcon
            aria-label="Running"
            className="size-4 shrink-0 animate-spin text-butterui-accent motion-reduce:animate-none"
          />
        ) : (
          <Result step={step} />
        )}
      </div>
      {!step.running && step.lines && <Lines lines={step.lines} />}
    </div>
  );
}

function Result({ step }: { step: Step }) {
  return (
    <p
      className={`flex shrink-0 items-center gap-1.5 text-xs ${step.failed ? "text-butterui-danger" : "text-butterui-muted"}`}
    >
      {step.result}
      {step.failed ? (
        <XIcon aria-hidden className="size-4" />
      ) : (
        <CheckIcon aria-hidden className="size-4 text-butterui-success" />
      )}
    </p>
  );
}

function Lines({ lines }: { lines: string[] }) {
  return (
    <pre className="overflow-x-auto border-butterui-border border-t py-2 font-mono text-xs leading-5">
      {lines.map((line) => (
        <span key={line} className={`block px-3 ${lineStyles(line)}`}>
          {line}
        </span>
      ))}
    </pre>
  );
}

function lineStyles(line: string) {
  if (line.startsWith("+"))
    return "bg-butterui-success/10 text-butterui-success";
  if (line.startsWith("-")) return "bg-butterui-danger/10 text-butterui-danger";
  return "text-butterui-muted";
}
