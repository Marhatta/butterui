import styles from "./app.module.css";
import { AppMerge } from "./app-merge";
import { AppNotes } from "./app-notes";
import { AppUploads } from "./app-uploads";
import { Part } from "./part";

const FACTS = [{ name: "Branch", value: "fix/checkout-price" }];

/** The task's details, on the right. */
export function AppDetails() {
  return (
    <div className={styles.details}>
      <dl className={styles.plain}>
        {FACTS.map(({ name, value }) => (
          <div key={name} className="flex justify-between py-1">
            <dt className="text-butterui-muted">{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <Part name="Autosave field" slug="autosave-field">
        <AppNotes />
      </Part>
      <Part name="Async button" slug="async-button">
        <AppMerge />
      </Part>
      <Part name="Task tray" slug="task-tray" className="mt-auto [--over:14px]">
        <AppUploads />
      </Part>
    </div>
  );
}
