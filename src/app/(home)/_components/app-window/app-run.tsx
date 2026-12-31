import { AgentStep } from "@/components/follow-tail/examples/parts/agent-step";
import { useFakeRun } from "@/components/follow-tail/examples/parts/use-fake-run";
import {
  FollowTail,
  FollowTailContent,
} from "@/components/follow-tail/follow-tail";
import styles from "./app.module.css";
import { AppReply } from "./app-reply";
import { Part } from "./part";

/** The middle of the app: an agent at work, and a field to answer it. */
export function AppRun() {
  const { rows, running } = useFakeRun();

  return (
    <div className={styles.run}>
      <Part
        name="Follow tail"
        slug="follow-tail"
        className="mx-3 mt-6 min-h-0 flex-1 [--card:0px] [--over:16px]"
      >
        <FollowTail
          aria-label="Agent run"
          className="h-full rounded-2xl bg-butterui-surface"
        >
          <FollowTailContent
            aria-busy={running}
            className="flex flex-col gap-3.5 px-3 pb-5 leading-6"
          >
            <p className="max-w-[85%] self-end rounded-2xl bg-butterui-raised px-4 py-2">
              The checkout test fails on my machine. Can you fix it?
            </p>
            {rows.map((row) =>
              row.type === "text" ? (
                <p key={row.id}>{row.text}</p>
              ) : (
                <AgentStep key={row.id} step={row} />
              ),
            )}
          </FollowTailContent>
        </FollowTail>
      </Part>
      <Part name="Ghost field" slug="ghost-field" className="mx-6 mt-7 mb-6">
        <AppReply />
      </Part>
    </div>
  );
}
