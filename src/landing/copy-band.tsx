import { Accent, Dot } from "./type";

/** "Copy the file. It's yours.": the dark band about how you get the code. */
export function CopyBand() {
  return (
    <section className="dark grid items-center gap-14 rounded-[28px] bg-butterui-background px-8 py-20 text-butterui-foreground sm:px-20 sm:py-20 lg:grid-cols-2 lg:gap-20">
      <div>
        <h2 className="font-display-soft text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[0.95] tracking-[-0.035em]">
          Copy the file.
          <br />
          <Accent>It's yours</Accent>
          <Dot />
        </h2>
        <p className="mt-5.5 max-w-[420px] text-base text-butterui-muted leading-relaxed">
          One file of plain React and Tailwind for each part. Nothing to
          install, nothing to update.
        </p>
      </div>
      <pre className="whitespace-pre-wrap break-words rounded-2xl bg-butterui-surface px-6.5 py-5.5 font-mono text-butterui-muted text-sm leading-[1.8] shadow-[0_0_0_1px_var(--butterui-border)]">
        <code>
          <span className="text-butterui-accent">{"<AsyncButton"}</span>
          {"\n  "}
          <span className="text-butterui-foreground">status</span>
          {"={status}\n  "}
          <span className="text-butterui-foreground">onClick</span>
          {"={save}\n"}
          <span className="text-butterui-accent">{">"}</span>
          {"\n  Save changes\n"}
          <span className="text-butterui-accent">{"</AsyncButton>"}</span>
        </code>
      </pre>
    </section>
  );
}
