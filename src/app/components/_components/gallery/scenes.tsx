import Image from "next/image";
import type { ReactNode } from "react";
import { AppWindow } from "./app-window";

/*
 * Where each component sits in its tile: the place it has in a real app. A dock
 * is at the bottom of a screen, a task tray in the corner. Windows run into an
 * edge of the tile, as if it shows one part of a bigger screen.
 *
 * Never let an edge cut off a control. People can still reach it with the
 * keyboard, and then they can't see where they are.
 */
type Scene = { children: ReactNode };

/** Hangs from the top: the end of a page editor, where its buttons are. */
export function PublishScene({ children }: Scene) {
  return (
    <div className="mx-auto w-[calc(100%-2.5rem)] max-w-80 overflow-hidden rounded-b-2xl border border-butterui-border border-t-0 bg-butterui-surface text-left shadow-lg">
      <Image
        src="/examples/product-tour/cabin-evening.webp"
        alt=""
        width={640}
        height={256}
        className="h-32 w-full object-cover"
      />
      <div className="flex flex-col items-start p-5">
        <p className="font-semibold">Mountain cabins</p>
        <p className="mt-0.5 mb-4 text-butterui-muted text-sm">
          Your page is ready to go live.
        </p>
        {children}
      </div>
    </div>
  );
}

/** Fills the bottom right: a page of settings. */
export function SettingsScene({ children }: Scene) {
  return (
    <AppWindow
      title="Workspace"
      className="mt-12 ml-12 h-full rounded-tl-2xl border-r-0 pl-7"
    >
      {children}
    </AppWindow>
  );
}

const FOLDERS = [
  ["Photos", "24 files"],
  ["Video", "3 files"],
  ["Press", "8 files"],
];

/** In the corner, over the files that people are working with. */
export function UploadScene({ children }: Scene) {
  return (
    <>
      <AppWindow
        title="Launch files"
        className="mr-14 h-full rounded-br-2xl border-t-0 border-l-0"
      >
        <ul className="grid grid-cols-3 gap-2.5 text-sm">
          {FOLDERS.map(([name, files]) => (
            <li key={name} className="rounded-lg bg-butterui-raised p-3">
              <span className="block font-medium">{name}</span>
              <span className="text-butterui-muted text-xs">{files}</span>
            </li>
          ))}
        </ul>
      </AppWindow>
      <div className="absolute right-5 bottom-5 w-[calc(100%-2.5rem)] max-w-84 rounded-xl shadow-xl">
        {children}
      </div>
    </>
  );
}

const MAIL = [
  ["Maya", "Photos for the launch"],
  ["Jonas", "Lunch on Thursday?"],
  ["Sofia", "The new price list"],
  ["Noor", "Notes from today"],
];

/** At the bottom of the screen, under an open window. */
export function DesktopScene({ children }: Scene) {
  return (
    <>
      <AppWindow
        title="Mail"
        className="mx-10 h-50 rounded-b-2xl border-t-0 px-5"
      >
        <ul className="grid grid-cols-1 gap-3 text-sm">
          {MAIL.map(([from, subject]) => (
            <li key={from} className="flex gap-3">
              <span className="w-12 font-medium">{from}</span>
              <span className="truncate text-butterui-muted">{subject}</span>
            </li>
          ))}
        </ul>
      </AppWindow>
      <div className="absolute inset-x-0 bottom-5 grid justify-items-center">
        {children}
      </div>
    </>
  );
}

/** Comes up from the bottom: the form for a new task. */
export function NewTaskScene({ children }: Scene) {
  return (
    <AppWindow
      title="New task"
      className="mx-9 mt-16 h-full rounded-t-2xl border-b-0"
    >
      {children}
      <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm">
        <dt className="text-butterui-muted">Assigned to</dt>
        <dd>Maya</dd>
        <dt className="text-butterui-muted">Due</dt>
        <dd>Friday</dd>
      </dl>
    </AppWindow>
  );
}

/** Hangs from the top, so the newest line at the end is what people see. */
export function AgentScene({ children }: Scene) {
  return (
    <div className="px-10 [&>div]:mx-auto [&>div]:rounded-t-none [&>div]:border-t-0 [&>div]:shadow-lg">
      {children}
    </div>
  );
}

/** Fills the bottom left, with the bell in the free corner. */
export function TeamScene({ children }: Scene) {
  return (
    <div className="h-full pt-14 pr-12 [&>div]:h-full [&>div]:max-w-none [&>div]:rounded-none [&>div]:rounded-tr-2xl [&>div]:border-l-0 [&>div]:shadow-lg">
      {children}
    </div>
  );
}

/** Hangs from the top right, like the header of an app. */
export function NotesScene({ children }: Scene) {
  return (
    <div className="pl-12 [&>div]:max-w-none [&>div]:rounded-none [&>div]:rounded-bl-2xl [&>div]:border-t-0 [&>div]:border-r-0 [&>div]:shadow-lg">
      {children}
    </div>
  );
}

/** Comes up from the bottom: a whole app to walk through. */
export function TourScene({ children }: Scene) {
  return <div className="grid justify-items-center px-8 pt-14">{children}</div>;
}
