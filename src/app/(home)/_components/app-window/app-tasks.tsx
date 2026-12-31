import { cn } from "@/lib/utils";
import styles from "./app.module.css";

const GROUPS = [
  {
    title: "In progress",
    tasks: [
      { name: "Fix the checkout test", note: "Running now", active: true },
      { name: "Faster search results", note: "Waiting for review" },
    ],
  },
  {
    title: "Done",
    tasks: [
      { name: "New pricing page", note: "Yesterday" },
      { name: "Export to CSV", note: "Monday" },
      { name: "Dark mode for emails", note: "Monday" },
    ],
  },
];

/** The list of tasks beside the menu. Only a picture of an app, not a part. */
export function AppTasks() {
  return (
    <div className={cn(styles.plain, styles.tasks)}>
      <p className="-mb-3 flex h-14 items-center px-3 font-medium">Fieldwork</p>
      {GROUPS.map(({ title, tasks }) => (
        <div key={title}>
          <p className="px-3 pb-2 text-butterui-muted text-xs">{title}</p>
          <ul>
            {tasks.map(({ name, note, active }) => (
              <li
                key={name}
                className={cn(
                  "rounded-lg px-3 py-2",
                  active && "bg-butterui-raised",
                )}
              >
                <p className="truncate font-medium">{name}</p>
                <p className="text-butterui-muted text-xs">{note}</p>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <p className="mt-auto flex items-center gap-2.5 border-butterui-border border-t px-3 py-4">
        <span
          aria-hidden
          className="grid size-7 place-items-center rounded-full bg-butterui-raised font-medium text-xs"
        >
          AK
        </span>
        Ada Kim
      </p>
    </div>
  );
}
