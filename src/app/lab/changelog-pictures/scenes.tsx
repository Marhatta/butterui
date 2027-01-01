"use client";
import {
  BellIcon,
  CalendarIcon,
  CameraIcon,
  CircleXIcon,
  FileTextIcon,
  FolderIcon,
  MailIcon,
  MusicIcon,
  PencilIcon,
  SearchIcon,
  Trash2Icon,
  WrenchIcon,
} from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { ChangelogWidget } from "@/components/changelog-widget/changelog-widget";
import {
  Dock,
  DockBadge,
  DockItem,
  DockSeparator,
} from "@/components/dock/dock";
import { AgentStep } from "@/components/follow-tail/examples/parts/agent-step";
import {
  FollowTail,
  FollowTailContent,
} from "@/components/follow-tail/follow-tail";
import { NotificationInbox } from "@/components/notification-inbox/notification-inbox";
import { ProductTour } from "@/components/product-tour/product-tour";
import { TaskTray } from "@/components/task-tray/task-tray";

const ago = (hours: number) => new Date(Date.now() - hours * 3600_000);
const photo = (name: string) => `/examples/product-tour/cabin-${name}.webp`;
const deep =
  "shadow-[0_2px_6px_rgb(0_0_0/0.12),0_28px_50px_-18px_rgb(0_0_0/0.45)]";

const noop = () => {};

/** An app window with a top bar. The component's button is at its end. */
const Window = ({
  title,
  height,
  button,
  children,
}: {
  title: string;
  height: number;
  button?: ReactNode;
  children: ReactNode;
}) => (
  <div
    data-part
    style={{ height }}
    className={`w-124 overflow-hidden rounded-2xl bg-butterui-surface text-butterui-foreground text-sm ${deep}`}
  >
    <div className="flex h-13 items-center justify-between border-butterui-border border-b ps-5 pe-3">
      <span className="font-semibold">{title}</span>
      {button}
    </div>
    {children}
  </div>
);

const Changelog = () => (
  <Window
    title="Notes"
    height={442}
    button={
      <ChangelogWidget
        lastSeenId="old"
        entries={[
          {
            id: "dark",
            date: "2026-12-28",
            title: "Dark mode is here",
            body: "Easier on the eyes at night.",
            image: {
              src: "/examples/changelog-widget/dark-mode.svg",
              alt: "",
            },
          },
        ]}
      />
    }
  >
    <div className="grid gap-5 p-5">
      {["Ideas", "Trip", "Recipes", "Books", "Work", "Home"].map((name) => (
        <span key={name} className="text-butterui-muted">
          {name}
        </span>
      ))}
    </div>
  </Window>
);

const Face = ({ name, color }: { name: string; color: string }) => (
  <span
    className="grid size-full place-items-center rounded-full font-semibold text-white"
    style={{ background: color }}
  >
    {name}
  </span>
);

const Inbox = () => (
  <Window
    title="Acme"
    height={388}
    button={
      <NotificationInbox
        onReadChange={noop}
        notifications={[
          {
            id: "1",
            title: "Maya commented on Homepage",
            detail: "Love the new headline!",
            date: ago(0.1),
            icon: <Face name="MR" color="#c2613f" />,
          },
          {
            id: "2",
            title: "Build failed on main",
            detail: "2 tests failed in checkout",
            date: ago(0.6),
            icon: <CircleXIcon className="text-butterui-danger" />,
          },
        ]}
      />
    }
  >
    <div className="grid gap-5 p-5">
      {["Home", "Pages", "Posts", "Team", "Plans", "Help"].map((name) => (
        <span key={name} className="text-butterui-muted">
          {name}
        </span>
      ))}
    </div>
  </Window>
);

const APPS = [
  ["Files", <FolderIcon key="f" />, "from-[#6bb8f5] to-[#2f7fdc]"],
  ["Mail", <MailIcon key="m" />, "from-[#7d8cf8] to-[#4a4fd8]"],
  ["Calendar", <CalendarIcon key="c" />, "from-[#ff8a73] to-[#e04f3e]"],
  ["Photos", <CameraIcon key="p" />, "from-[#ffc65c] to-[#f08c1d]"],
  ["Music", <MusicIcon key="u" />, "from-[#ff86b0] to-[#dd3f7c]"],
] as const;
const Apps = () => (
  <Dock aria-label="Apps" data-part>
    {APPS.map(([name, icon, color]) => (
      <DockItem
        key={name}
        label={name}
        icon={icon}
        className={`bg-linear-to-b text-white ${color}`}
        active={name === "Files" || name === "Mail"}
        badge={name === "Mail" && <DockBadge>3</DockBadge>}
      />
    ))}
    <DockSeparator />
    <DockItem label="Trash" icon={<Trash2Icon />} />
  </Dock>
);

const Thumb = ({ name }: { name: string }) => (
  // biome-ignore lint/performance/noImgElement: a small scene
  <img src={photo(name)} alt="" className="size-full rounded-lg object-cover" />
);
const Tray = () => (
  <div data-part className={`w-92 rounded-2xl ${deep}`}>
    <TaskTray
      autoCollapse={false}
      onPause={noop}
      onResume={noop}
      onCancel={noop}
      onRetry={noop}
      onDismiss={noop}
      tasks={[
        {
          id: "v",
          name: "Cabin at night.mp4",
          icon: <Thumb name="night" />,
          status: "pending",
          progress: 64,
          detail: "27 of 42 MB",
        },
        {
          id: "p",
          name: "Travel plan.pdf",
          icon: <FileTextIcon />,
          status: "error",
          progress: 18,
          error: "Offline",
        },
        {
          id: "t",
          name: "First snow.jpg",
          icon: <Thumb name="snow" />,
          status: "success",
        },
      ]}
    />
  </div>
);

/** Scrolled up a little, so one row is new and the pill shows. */
const Tail = () => {
  const [more, setMore] = useState(false);
  useEffect(() => {
    addEventListener("add-row", () => setMore(true), { once: true });
  }, []);
  return (
    <div className="dark">
      <Window title="Fix the checkout test" height={312}>
        <FollowTail aria-label="Agent run" className="h-65 bg-butterui-surface">
          <FollowTailContent className="flex flex-col gap-3 p-5 leading-6">
            <p className="max-w-[85%] self-end rounded-2xl bg-butterui-raised px-4 py-2">
              Can you fix the checkout test?
            </p>
            <AgentStep
              step={{
                icon: SearchIcon,
                running: false,
                title: "Read checkout.ts",
                result: "84 lines",
              }}
            />
            <AgentStep
              step={{
                icon: PencilIcon,
                running: false,
                title: "Edit checkout.ts",
                result: "+1 -1",
                lines: [
                  "- return price.toFixed(2);",
                  "+ return euro.format(price);",
                ],
              }}
            />
            <p>Prices now follow the reader's language.</p>
            {more && (
              <AgentStep
                step={{
                  icon: WrenchIcon,
                  running: false,
                  title: "Run the tests",
                  result: "24 passed",
                }}
              />
            )}
          </FollowTailContent>
        </FollowTail>
      </Window>
    </div>
  );
};

const Tour = () => {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    setTimeout(() => setOpen(true), 800);
  }, []);
  return (
    <>
      <Window
        title="New email"
        height={250}
        button={<BellIcon className="me-2 size-4 text-butterui-muted" />}
      >
        <div className="grid grid-cols-3 gap-4 p-5">
          {["snow", "evening", "night"].map((name) => (
            <div key={name} id={name} className="rounded-lg">
              {/* biome-ignore lint/performance/noImgElement: a small scene */}
              <img
                src={photo(name)}
                alt=""
                className="h-24 w-full rounded-lg object-cover object-[72%_50%]"
              />
            </div>
          ))}
        </div>
        <p className="px-5 font-semibold text-base">A weekend in the snow</p>
        <p className="px-5 pt-1 text-butterui-muted">Three nights, one fire.</p>
      </Window>
      <ProductTour
        open={open}
        onOpenChange={setOpen}
        steps={[
          {
            id: "a",
            target: "#evening",
            title: "Pick your picture",
            content: "People see it first, before they read a word.",
          },
          { id: "b", title: "Two", content: "Two" },
          { id: "c", title: "Three", content: "Three" },
        ]}
      />
    </>
  );
};

export type Picture = {
  Scene: () => ReactNode;
  /** The butter behind it: its dark, middle and light color. */
  colors: [string, string, string];
  /** Which part of the butter, from the left and the top. */
  from: [number, number];
};

/**
 * One scene per changelog picture, named like the entry. It shows the whole
 * component in a believable app, with real words in it.
 */
export const pictures: Record<string, Picture> = {
  "changelog-widget": {
    Scene: Changelog,
    colors: ["#3d5a80", "#7d9cc0", "#dce8f2"],
    from: [16, 240],
  },
  "product-tour": {
    Scene: Tour,
    colors: ["#5b4a86", "#a08cc8", "#eee6f8"],
    from: [496, 48],
  },
  "notification-inbox": {
    Scene: Inbox,
    colors: ["#b0533f", "#e39a80", "#fbe3d6"],
    from: [240, 304],
  },
  "follow-tail": {
    Scene: Tail,
    colors: ["#0e3b33", "#2f7464", "#a9d3c2"],
    from: [656, 304],
  },
  dock: {
    Scene: Apps,
    colors: ["#1f4f6b", "#5ba3bd", "#dff2f2"],
    from: [80, 32],
  },
  "task-tray": {
    Scene: Tray,
    colors: ["#6c7350", "#a9b18a", "#ecefd9"],
    from: [384, 160],
  },
};
