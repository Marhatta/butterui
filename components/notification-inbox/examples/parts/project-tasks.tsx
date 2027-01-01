import {
  CircleAlertIcon,
  CircleCheckIcon,
  CircleDashedIcon,
} from "lucide-react";

const TASKS = [
  {
    name: "New hero for the homepage",
    due: "Today",
    who: "MR",
    icon: <CircleDashedIcon className="text-butterui-muted" />,
  },
  {
    name: "Fix the checkout test",
    due: "Late",
    who: "JT",
    icon: <CircleAlertIcon className="text-butterui-danger" />,
  },
  {
    name: "Write the launch email",
    due: "Fri",
    who: "SK",
    icon: <CircleCheckIcon className="text-butterui-success" />,
  },
];

/** What a made-up project app shows, so the bell has an app around it. */
export function ProjectTasks() {
  return (
    <ul className="w-full divide-y divide-butterui-border text-start">
      {TASKS.map(({ name, due, who, icon }) => (
        <li
          key={name}
          className="flex h-9 items-center gap-2.5 [&_svg]:size-4 [&_svg]:shrink-0"
        >
          {icon}
          <span className="min-w-0 flex-1 truncate">{name}</span>
          <span className="text-butterui-muted text-xs">{due}</span>
          <span className="grid size-6 place-items-center rounded-full bg-butterui-raised font-medium text-[10px] text-butterui-muted">
            {who}
          </span>
        </li>
      ))}
    </ul>
  );
}
