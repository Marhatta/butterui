"use client";

import { type ReactNode, useEffect, useState } from "react";
import {
  type InboxNotification,
  type InboxStatus,
  NotificationInbox,
} from "@/components/notification-inbox/notification-inbox";

const STATUSES: InboxStatus[] = ["success", "pending", "error"];

const HOUR = 60 * 60 * 1000;

const start = (): InboxNotification[] =>
  Array.from({ length: 35 }, (_, index) => ({
    id: `report-${index}`,
    title: `Report ${35 - index} is ready`,
    detail: index % 3 === 0 ? "It has 12 pages and 4 charts." : undefined,
    date: new Date(Date.now() - index * 7 * HOUR),
    read: index > 2,
  }));

let sent = 0;

/** Every state, with the bell in each corner of the screen. */
export default function NotificationDemo() {
  const [list, setList] = useState<InboxNotification[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);
  const [status, setStatus] = useState<InboxStatus>("success");
  const [empty, setEmpty] = useState(false);
  const [dark, setDark] = useState(false);
  const [rtl, setRtl] = useState(false);
  const [live, setLive] = useState(false);

  // In the browser, because the dates depend on the time of the visit.
  useEffect(() => setList(start()), []);

  function add() {
    sent += 1;
    const id = `new-${sent}`;
    const title = `Alex mentioned you in Plan ${sent}`;
    setList((all) => [{ id, title, date: new Date() }, ...all]);
  }

  function setRead(ids: string[], read: boolean) {
    setList((all) =>
      all.map((one) => (ids.includes(one.id) ? { ...one, read } : one)),
    );
  }

  const shown = list.filter(({ id }) => !removed.includes(id));

  // biome-ignore lint/correctness/useExhaustiveDependencies: `add` is new on every render, but does the same.
  useEffect(() => {
    if (!live) return;
    const timer = setInterval(add, 3000);
    return () => clearInterval(timer);
  }, [live]);

  const bell = (
    <NotificationInbox
      notifications={empty ? [] : shown}
      status={status}
      onRetry={() => setStatus("success")}
      onReadChange={setRead}
      onRemovedChange={(ids, isRemoved) =>
        setRemoved((all) =>
          isRemoved ? [...all, ...ids] : all.filter((id) => !ids.includes(id)),
        )
      }
    />
  );

  return (
    <div
      dir={rtl ? "rtl" : "ltr"}
      className={`${dark ? "dark " : ""}flex min-h-screen flex-col justify-between gap-6 bg-butterui-background p-4 text-butterui-foreground`}
    >
      <div className="flex justify-between">
        {bell}
        {bell}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <label className="flex min-h-11 items-center gap-2">
          Status
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as InboxStatus)}
            className="min-h-11 bg-butterui-surface px-2 pointer-coarse:text-base"
          >
            {STATUSES.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <Toggle label="Empty" checked={empty} onChange={setEmpty} />
        <Toggle label="Dark" checked={dark} onChange={setDark} />
        <Toggle label="Right to left" checked={rtl} onChange={setRtl} />
        <Toggle label="One every 3 seconds" checked={live} onChange={setLive} />
        <Press onClick={add}>Send a notification</Press>
      </div>
      <div className="flex justify-between">
        {bell}
        {bell}
      </div>
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex min-h-11 items-center gap-2">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 accent-butterui-accent"
      />
      {label}
    </label>
  );
}

function Press({
  onClick,
  children,
}: {
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-11 cursor-pointer rounded-lg border border-butterui-border bg-butterui-surface px-4 font-medium hover:bg-butterui-raised focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:outline-offset-2"
    >
      {children}
    </button>
  );
}
