"use client";

import {
  CalendarIcon,
  FolderIcon,
  MailIcon,
  MusicIcon,
  Trash2Icon,
} from "lucide-react";
import { AsyncButton } from "@/components/async-button/async-button";
import { AutosaveField } from "@/components/autosave-field/autosave-field";
import { Dock, DockItem, DockSeparator } from "@/components/dock/dock";
import { type Task, TaskTray } from "@/components/task-tray/task-tray";

/*
 * A still picture of each component for its gallery tile. The tile is a link,
 * so nothing in here can be used and the callbacks do nothing.
 */

const noop = () => {};

export function ButtonPreview() {
  return (
    // A little larger, so one small part fills its tile.
    <div className="scale-125">
      <AsyncButton status="idle">Save changes</AsyncButton>
    </div>
  );
}

export function AutosavePreview() {
  return (
    <div className="w-full max-w-xs">
      <AutosaveField
        label="Workspace name"
        defaultValue="Fieldwork Studio"
        status="idle"
        onSave={noop}
      />
    </div>
  );
}

/** Three pretend uploads, part of the way through. */
const tasks: Task[] = ["brand-kit.zip", "cover.jpg", "invoice.pdf"].map(
  (name, index) => ({
    id: name,
    name,
    status: "pending",
    progress: 70 - index * 25,
  }),
);

export function TrayPreview() {
  return (
    <div className="w-full max-w-sm">
      <TaskTray
        tasks={tasks}
        onPause={noop}
        onResume={noop}
        onCancel={noop}
        onRetry={noop}
        onDismiss={noop}
        autoCollapse={false}
      />
    </div>
  );
}

export function DockPreview() {
  return (
    <Dock aria-label="Apps">
      <DockItem label="Files" icon={<FolderIcon />} active />
      <DockItem label="Mail" icon={<MailIcon />} active />
      <DockItem label="Calendar" icon={<CalendarIcon />} />
      <DockItem label="Music" icon={<MusicIcon />} />
      <DockSeparator />
      <DockItem label="Trash" icon={<Trash2Icon />} />
    </Dock>
  );
}
