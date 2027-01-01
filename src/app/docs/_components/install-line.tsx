import { SITE_URL } from "@/lib/site";
import { CopyButton } from "@/shell/copy-button";

/** The install command under a component's title. The Install section has the rest. */
export function InstallLine({ name }: { name: string }) {
  const command = `npx shadcn@latest add ${SITE_URL}/r/${name}.json`;
  return (
    <div className="flex items-center rounded-xl border bg-fd-card ps-4">
      <code
        // A scroll area has to be reachable with the keyboard.
        // biome-ignore lint/a11y/noNoninteractiveTabindex: see above
        tabIndex={0}
        className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap py-3 text-[0.8125rem] [scrollbar-width:none]"
      >
        {command}
      </code>
      <CopyButton text={command} name="install command" trackAs={name} />
    </div>
  );
}
