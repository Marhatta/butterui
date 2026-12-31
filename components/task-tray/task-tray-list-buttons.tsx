import { TextButton } from "./task-tray-buttons";
import { isUnfinished } from "./task-tray-progress";
import type { Task, TaskHandlers } from "./task-tray-types";
import { useKeepFocus } from "./use-keep-focus";

/** The buttons for several tasks at once. Each needs at least two of them. */
export function listButtonsFor(
  tasks: Task[],
  { onCancel, onRetry, onDismiss }: TaskHandlers,
) {
  const buttons = [
    {
      text: "Cancel all",
      className: "me-auto text-butterui-muted",
      onPress: onCancel,
      tasks: tasks.filter(({ status }) => isUnfinished(status)),
    },
    {
      text: "Retry failed",
      className: "text-butterui-danger",
      onPress: onRetry,
      tasks: tasks.filter(({ status }) => status === "error"),
    },
    {
      text: "Clear finished",
      className: "text-butterui-muted",
      onPress: onDismiss,
      tasks: tasks.filter(
        ({ status }) => status === "success" || status === "canceled",
      ),
    },
  ];
  return buttons.filter(({ onPress, tasks }) => onPress && tasks.length >= 2);
}

/** The line of buttons under the rows. */
export function TaskTrayListButtons({
  buttons,
}: {
  buttons: ReturnType<typeof listButtonsFor>;
}) {
  // These go away when the tasks change.
  const keepFocusProps = useKeepFocus("section");

  return (
    <div
      {...keepFocusProps}
      className="flex justify-end gap-2 border-butterui-border border-t px-2 py-2"
    >
      {buttons.map(({ text, className, onPress, tasks }) => (
        <TextButton
          key={text}
          focusFirst="section"
          onPress={() => {
            for (const task of tasks) onPress?.(task);
          }}
          className={className}
        >
          {text}
        </TextButton>
      ))}
    </div>
  );
}
