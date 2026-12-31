"use client";

import {
  CalendarIcon,
  KanbanIcon,
  PlusIcon,
  RocketIcon,
  UsersIcon,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import {
  ProductTour,
  type TourStep,
} from "@/components/product-tour/product-tour";
import { ExampleApp } from "./parts/example-app";
import { ExampleButton, FIELD, TourStart } from "./parts/example-button";
import { ExamplePerson } from "./parts/example-person";

const STEPS: TourStep[] = [
  {
    id: "add",
    target: "#board-add",
    title: "Add your first task",
    content: "Everything your team does starts as a task.",
    waitFor: "click",
  },
  {
    id: "name",
    target: "#board-name",
    title: "What needs to be done?",
    content: "Short names are the easiest to find later.",
    waitFor: "value",
  },
  {
    id: "person",
    target: "#board-person",
    title: "Who takes it?",
    content: "They get a message right away.",
    waitFor: "value",
  },
  {
    id: "card",
    target: "#board-card",
    title: "It's on the board",
    content: "Move it to Doing when someone starts.",
  },
];

const NAV = [
  { label: "Board", icon: <KanbanIcon /> },
  { label: "Calendar", icon: <CalendarIcon /> },
  { label: "Team", icon: <UsersIcon /> },
];

const DOING = { name: "Pick the new colors", person: "Priya Shah" };
const DONE = { name: "Book a photographer", person: "Jonas Berg" };

/** Steps that wait for a press or a value. */
export default function ProductTourDoItYourself() {
  const [open, setOpen] = useState(false);
  const [task, setTask] = useState<typeof DOING | null>(null);

  function start() {
    setTask(null);
    setOpen(true);
  }

  return (
    <ExampleApp
      name="Orbit"
      logo={<RocketIcon />}
      nav={NAV}
      title="Website launch"
      actions={<TourStart onClick={start} />}
      className="grid content-start gap-3 @md:grid-cols-3"
    >
      <Column name="To do">
        {task ? (
          <div
            id="board-card"
            className="grid gap-2 rounded-lg bg-butterui-surface p-2.5 shadow-sm"
          >
            <input
              id="board-name"
              value={task.name}
              onChange={(event) =>
                setTask({ ...task, name: event.target.value })
              }
              aria-label="Name of the task"
              placeholder="Write the welcome text"
              autoComplete="off"
              className={FIELD}
            />
            <select
              id="board-person"
              value={task.person}
              onChange={(event) =>
                setTask({ ...task, person: event.target.value })
              }
              aria-label="Who does it"
              className={FIELD}
            >
              <option value="">Nobody yet</option>
              <option>Maya Lind</option>
              <option>Priya Shah</option>
              <option>Jonas Berg</option>
            </select>
          </div>
        ) : (
          <ExampleButton
            id="board-add"
            onClick={() => setTask({ name: "", person: "" })}
            className="w-full"
          >
            <PlusIcon aria-hidden="true" />
            Add a task
          </ExampleButton>
        )}
      </Column>
      <Column name="Doing">
        <Task {...DOING} />
      </Column>
      <Column name="Done">
        <Task {...DONE} />
      </Column>
      <ProductTour steps={STEPS} open={open} onOpenChange={setOpen} />
    </ExampleApp>
  );
}

function Column({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2 rounded-xl bg-butterui-background p-2 @md:min-h-64">
      <p className="px-1 pt-1 font-medium text-butterui-muted text-xs">
        {name}
      </p>
      {children}
    </div>
  );
}

function Task({ name, person }: { name: string; person: string }) {
  return (
    <div className="flex items-start justify-between gap-2 rounded-lg bg-butterui-surface p-2.5 shadow-sm">
      <span className="font-medium">{name}</span>
      <ExamplePerson name={person} />
    </div>
  );
}
