"use client";

import { ChevronDownIcon, MoveIcon, XIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  type ComponentPropsWithoutRef,
  forwardRef,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  butterFloat,
  butterSpring,
  reducedMotionFallback,
} from "@/components/butterui/butter-motion";
import { useControllableState } from "@/components/butterui/hooks/use-controllable-state";
import { cn } from "@/lib/utils";
import { TaskTrayList } from "./task-tray-list";
import { TaskTrayRing } from "./task-tray-ring";
import { pressStyles } from "./task-tray-row";
import { summarize } from "./task-tray-summary";
import { useAutoCollapse } from "./use-auto-collapse";
import { useAutoDismiss } from "./use-auto-dismiss";
import { type TrayCorner, useCornerDrag } from "./use-corner-drag";
import { useCornerRadius } from "./use-corner-radius";

export type TaskStatus =
  | "queued"
  | "pending"
  | "paused"
  | "success"
  | "error"
  | "canceled";

export type Task = {
  /** Unique in the list, and the same for the life of the task. */
  id: string;
  /** What people see, such as a file name. */
  name: string;
  status: TaskStatus;
  /** From 0 to 100. Leave it out while the length of the task is unknown. */
  progress?: number;
  /** Replaces the status word, for example "12 of 40 MB" or "2 min left". A failed or canceled task always says so. */
  detail?: string;
  /** Replaces "Failed" on a failed task, for example "File is too large". */
  error?: string;
  /** Shown in a small tile at the start of the row, such as a file type icon. */
  icon?: ReactNode;
  /** A button for the next step, such as "Open" on a finished upload or "Undo" on a canceled one. Shown in any status. */
  action?: { label: string; onClick: (task: Task) => void };
};

/** How many tasks have each status. Passed to `summary`. */
export type TaskCounts = Record<TaskStatus, number> & { total: number };

type TaskTrayOwnProps = {
  /** The tasks to show, in order. Your app owns this list. */
  tasks: Task[];
  /** Makes the name of a finished task a button, for example to open the file. Named so it doesn't hide the native `onSelect` event of `<section>`. */
  onTaskClick?: (task: Task) => void;
  /** Shows a cancel button on waiting, running and paused tasks, and "Cancel all" below the list. Escape does the same. */
  onCancel?: (task: Task) => void;
  /** Shows a pause button on running tasks. */
  onPause?: (task: Task) => void;
  /** Shows a resume button on paused tasks. */
  onResume?: (task: Task) => void;
  /** Shows a Retry button on failed and canceled tasks, and "Retry failed" below the list. */
  onRetry?: (task: Task) => void;
  /** Shows a close button on finished tasks, "Clear finished" below the list, and a close button on the tray when everything is done. */
  onDismiss?: (task: Task) => void;
  /** Clears the tray a few seconds after every task is done or canceled, by calling `onDismiss` for each. The wait starts over while people point at it or focus it. Never runs when a task failed. */
  autoDismiss?: boolean;
  /** The two lines in the header. Leave it out for the built-in sentences. */
  summary?: (counts: TaskCounts) => { title: ReactNode; detail?: ReactNode };
  /** Whether the list is showing. Pass it to control the tray yourself. */
  open?: boolean;
  /** Whether the list starts open, when you don't control it. */
  defaultOpen?: boolean;
  /** Called when people open or close the list, and when it closes or opens by itself. */
  onOpenChange?: (open: boolean) => void;
  /** Closes the list a moment after everything finishes, and opens it when work starts again. */
  autoCollapse?: boolean;
  /** How tall the list gets before it scrolls. */
  maxHeight?: string | number;
  /** Which side the closed pill sits on. Use "end" when the tray is pinned to the right. Not used with `draggable`, where the corner decides. */
  align?: "start" | "end";
  /** Floats the tray in a corner of the screen. People can drag it, or throw it, to another corner. */
  draggable?: boolean;
  /** The corner a draggable tray sits in. Pass it to control the corner yourself, for example to remember it. */
  corner?: TrayCorner;
  /** The corner a draggable tray starts in, when you don't control it. */
  defaultCorner?: TrayCorner;
  /** Called when people move a draggable tray to another corner. */
  onCornerChange?: (corner: TrayCorner) => void;
};

export type { TrayCorner };

// Motion uses these four names for its own props, so they can't pass through.
type MotionNames = "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart";

export type TaskTrayProps = TaskTrayOwnProps &
  Omit<
    ComponentPropsWithoutRef<"section">,
    keyof TaskTrayOwnProps | MotionNames
  >;

/** A list of background tasks, each with its status and progress. */
// `forwardRef` is needed for React 18, where `ref` is not a normal prop.
export const TaskTray = forwardRef<HTMLElement, TaskTrayProps>(
  function TaskTray(
    {
      tasks,
      onTaskClick,
      onCancel,
      onPause,
      onResume,
      onRetry,
      onDismiss,
      summary = summarize,
      open,
      defaultOpen = true,
      onOpenChange,
      autoCollapse = true,
      autoDismiss = false,
      maxHeight = "20rem",
      align = "start",
      draggable = false,
      corner,
      defaultCorner = "bottom-end",
      onCornerChange,
      className,
      hidden,
      onPointerEnter,
      onPointerLeave,
      onFocus,
      onBlur,
      ...props
    },
    ref,
  ) {
    const reducedMotion = useReducedMotion();
    useEffect(() => warnRepeatedIds(tasks), [tasks]);
    const section = useRef<HTMLElement | null>(null);
    const [where, setCorner] = useControllableState(
      corner,
      defaultCorner,
      onCornerChange,
    );
    const drag = useCornerDrag({
      enabled: draggable,
      ref: section,
      setCorner,
      reducedMotion: Boolean(reducedMotion),
    });
    const side = draggable ? (where.endsWith("end") ? "end" : "start") : align;
    const [isOpen, setOpen] = useControllableState(
      open,
      defaultOpen,
      onOpenChange,
    );
    // Start and end swap sides on a right-to-left page.
    const [rtl, setRtl] = useState(false);
    useEffect(() => {
      const element = section.current;
      // Read when the list opens, which is where the "Move" button is.
      if (element && isOpen)
        setRtl(getComputedStyle(element).direction === "rtl");
    }, [isOpen]);

    const counts = countTasks(tasks);
    const status = headerStatus(counts);
    const overall = summarizeProgress(tasks);
    const { title, detail } = summary(counts);

    useAutoCollapse({
      // A list that closed under someone's focus would lose their place.
      inUse: () => {
        const active = document.activeElement;
        return Boolean(
          section.current?.contains(active) &&
            active?.closest("[data-tray-list]"),
        );
      },
      enabled: autoCollapse,
      busy: counts.queued + counts.pending + counts.paused > 0,
      failed: counts.error > 0,
      open: isOpen,
      setOpen,
    });

    // Nothing left to do: every task finished, and none failed.
    const finished =
      tasks.length > 0 && counts.success + counts.canceled === counts.total;
    const canClose = Boolean(onDismiss) && finished;
    const closeAll = () => {
      for (const task of tasks) onDismiss?.(task);
    };
    // Pointer or focus on the tray holds the auto dismiss timer.
    const [pointing, setPointing] = useState(false);
    const [focused, setFocused] = useState(false);
    useAutoDismiss({
      enabled: autoDismiss && Boolean(onDismiss),
      ready: finished,
      held: pointing || focused,
      dismiss: closeAll,
    });
    // Stays shown while the surface fades out, then hides.
    const [gone, setGone] = useState(tasks.length === 0);
    if (tasks.length > 0 && gone) setGone(false);
    // A hidden tray may never hear the pointer leave or focus move on, which
    // would stop the next batch from clearing itself.
    if (tasks.length === 0 && (pointing || focused)) {
      setPointing(false);
      setFocused(false);
    }

    const transition = reducedMotion ? reducedMotionFallback : butterSpring;
    const radius = useCornerRadius(section, isOpen);
    const percent = Math.round(overall?.value ?? 0);
    // The shape only animates when one of these changes. Moving a draggable
    // tray to another corner changes none, so the surface moves with the tray
    // instead of animating from where it was.
    const shapeKey = `${isOpen} ${Object.values(counts).join(" ")}`;

    return (
      <motion.section
        aria-label="Tasks"
        {...props}
        {...(draggable && drag.dragProps)}
        // Keeps your own style. The drag adds its offset to it.
        style={
          draggable ? { ...props.style, ...drag.dragProps.style } : props.style
        }
        ref={(element: HTMLElement | null) => {
          section.current = element;
          if (typeof ref === "function") ref(element);
          else if (ref) ref.current = element;
        }}
        // Hidden once the last task is gone and the surface has faded out.
        hidden={gone || hidden}
        onPointerEnter={(event) => {
          onPointerEnter?.(event);
          setPointing(true);
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          setPointing(false);
        }}
        onFocus={(event) => {
          onFocus?.(event);
          setFocused(true);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          if (!event.currentTarget.contains(event.relatedTarget))
            setFocused(false);
        }}
        tabIndex={-1}
        data-open={isOpen || undefined}
        data-corner={draggable ? where : undefined}
        className={cn(
          "group/tray flex flex-col outline-none",
          cornerStyles,
          side === "end" ? "items-end" : "items-start",
          draggable && floatStyles,
          draggable && (where.startsWith("top") ? "top-0" : "bottom-0"),
          draggable && (where.endsWith("end") ? "end-0" : "start-0"),
          className,
        )}
      >
        {/*
         * One surface that changes shape: a small pill when closed, a panel
         * when open. `layout` animates the change with transforms. Motion keeps
         * the corners round while it scales, because the radius is in `style`.
         */}
        <AnimatePresence initial={false} onExitComplete={() => setGone(true)}>
          {tasks.length > 0 && (
            <motion.div
              key="surface"
              layout
              layoutDependency={shapeKey}
              exit={{ opacity: 0, scale: reducedMotion ? 1 : 0.95 }}
              transition={transition}
              style={{ borderRadius: isOpen ? radius : 22 }}
              className={cn(
                surfaceStyles,
                isOpen ? "w-full" : "w-fit max-w-full",
              )}
            >
              <motion.div
                layout="position"
                layoutDependency={shapeKey}
                transition={transition}
                className="flex items-center"
              >
                {/* A status area, so screen readers read each new summary. */}
                <div role="status" className="min-w-0 flex-1">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    // A drag can start on the header. Motion waits for a few pixels of movement, so a tap is still a tap.
                    onPointerDown={draggable ? drag.startDrag : undefined}
                    onClick={(event) => {
                      // `detail` is 0 for a keyboard press, which is never the end of a drag.
                      if (draggable && drag.wasDragged() && event.detail > 0)
                        return;
                      setOpen(!isOpen);
                    }}
                    className={cn(
                      headerStyles,
                      // The same corners as the surface, so they don't cut off the focus ring.
                      isOpen
                        ? "min-h-14 w-full rounded-t-(--corner) rounded-b-md px-4"
                        : "min-h-11 rounded-full ps-3 pe-4",
                      // Stops the page from scrolling while people drag on touch screens.
                      draggable && "touch-none active:cursor-grabbing",
                    )}
                  >
                    {/* When everything is done, the ring settles with a soft bounce. */}
                    <motion.span
                      key={status === "success" ? "done" : "working"}
                      initial={status === "success" ? { scale: 0.8 } : false}
                      animate={{ scale: 1 }}
                      transition={
                        reducedMotion ? reducedMotionFallback : butterFloat
                      }
                      className="grid"
                    >
                      <TaskTrayRing
                        status={status}
                        value={overall?.value}
                        size={20}
                      />
                    </motion.span>

                    <span className="min-w-0 flex-1 text-start">
                      <span className="block truncate font-medium text-sm">
                        {title}
                      </span>
                      {isOpen && detail && (
                        <>
                          {" "}
                          <span className="block truncate text-butterui-muted text-xs">
                            {detail}
                          </span>
                        </>
                      )}
                    </span>

                    {/* The percent changes all the time, so screen readers skip it. The ring has the value. */}
                    {!isOpen &&
                      overall?.running &&
                      overall.value !== undefined && (
                        <span
                          aria-hidden
                          className="text-butterui-muted text-sm tabular-nums"
                        >
                          {percent}%
                        </span>
                      )}

                    {isOpen && (
                      <ChevronDownIcon
                        aria-hidden
                        className="size-4 rotate-180 text-butterui-muted"
                      />
                    )}
                  </button>
                </div>

                {/* Outside the button, because screen readers skip what is inside one. */}
                {overall?.running && (
                  <div
                    role="progressbar"
                    aria-label="All tasks"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={
                      overall.value === undefined ? undefined : percent
                    }
                    className="sr-only"
                  />
                )}

                {/* Nothing left to watch, so the whole tray can go. Failed tasks keep it open. */}
                {canClose && (
                  <button
                    type="button"
                    aria-label="Close tasks"
                    onClick={closeAll}
                    className={cn(headerIconStyles, !isOpen && "-ms-2 me-1")}
                  >
                    <XIcon aria-hidden className="size-4" />
                  </button>
                )}

                {/* Dragging needs a pointer, so a button moves the tray too, one corner at a time. */}
                {draggable && isOpen && (
                  <button
                    type="button"
                    aria-label={`Move to ${CORNER_NAME[rtl ? mirrored(NEXT_CORNER[where]) : NEXT_CORNER[where]]}`}
                    onClick={() => drag.moveTo(NEXT_CORNER[where])}
                    className={headerIconStyles}
                  >
                    <MoveIcon aria-hidden className="size-4" />
                  </button>
                )}
              </motion.div>

              {/* `popLayout` takes a leaving list out of the flow at once, so the surface can start shrinking while it fades. */}
              <AnimatePresence initial={false} mode="popLayout">
                {isOpen && (
                  <motion.div
                    key="list"
                    data-tray-list
                    layout="position"
                    layoutDependency={shapeKey}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={transition}
                  >
                    <TaskTrayList
                      tasks={tasks}
                      maxHeight={maxHeight}
                      onTaskClick={onTaskClick}
                      onCancel={onCancel}
                      onPause={onPause}
                      onResume={onResume}
                      onRetry={onRetry}
                      onDismiss={onDismiss}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.section>
    );
  },
);

/** Two tasks with one id break the animations without a sign. Say so while building. */
function warnRepeatedIds(tasks: Task[]) {
  const seen = new Set<string>();
  for (const task of tasks) {
    if (seen.has(task.id)) {
      console.error(
        `TaskTray: two tasks have the id "${task.id}". Give each task its own id.`,
      );
      return;
    }
    seen.add(task.id);
  }
}

function countTasks(tasks: Task[]): TaskCounts {
  const counts: TaskCounts = {
    total: tasks.length,
    queued: 0,
    pending: 0,
    paused: 0,
    success: 0,
    error: 0,
    canceled: 0,
  };
  for (const task of tasks) counts[task.status] += 1;
  return counts;
}

/** The status the header ring shows. The same order as the header sentences. */
function headerStatus(counts: TaskCounts): TaskStatus {
  if (counts.queued + counts.pending > 0) return "pending";
  if (counts.error > 0) return "error";
  if (counts.paused > 0) return "paused";
  if (counts.success > 0) return "success";
  return "canceled";
}

/**
 * One value for the whole list. Canceled tasks don't count. A failed task
 * counts as finished, or the ring could never fill.
 */
function summarizeProgress(tasks: Task[]) {
  const counted = tasks.filter((task) => task.status !== "canceled");
  if (counted.length === 0) return null;

  const total = counted.reduce((sum, task) => {
    if (task.status === "success" || task.status === "error") return sum + 100;
    if (task.status === "pending" || task.status === "paused") {
      return sum + (Number.isFinite(task.progress) ? Number(task.progress) : 0);
    }
    return sum;
  }, 0);
  const running = counted.some(
    (task) =>
      task.status === "pending" ||
      task.status === "queued" ||
      task.status === "paused",
  );

  // Nothing to show yet: a task has started and nothing says how far along it is.
  const unknown =
    total === 0 &&
    counted.some(
      (task) =>
        (task.status === "pending" || task.status === "paused") &&
        !Number.isFinite(task.progress),
    );

  return {
    running,
    value: unknown
      ? undefined
      : Math.min(100, Math.max(0, total / counted.length)),
  };
}

const surfaceStyles = cn(
  "overflow-hidden border border-butterui-border bg-butterui-surface text-butterui-foreground shadow-md",
  // The tray itself takes focus after Dismiss. Its ring shows on the surface.
  "group-focus-visible/tray:outline-2 group-focus-visible/tray:outline-butterui-ring group-focus-visible/tray:outline-offset-2",
);

// Follows your radius, and stops before the corners get too big for the text.
const cornerStyles =
  "rounded-(--corner) [--corner:min(calc(var(--butterui-radius)*2),1.5rem)]";

/** The corners as people see them on a left-to-right page. */
const CORNER_NAME: Record<TrayCorner, string> = {
  "top-start": "top left",
  "top-end": "top right",
  "bottom-end": "bottom right",
  "bottom-start": "bottom left",
};

/** The same corner seen from the other side, for right-to-left pages. */
const mirrored = (corner: TrayCorner): TrayCorner =>
  corner.endsWith("end")
    ? (corner.replace("end", "start") as TrayCorner)
    : (corner.replace("start", "end") as TrayCorner);

/** Each press moves a draggable tray on, going around the screen. */
const NEXT_CORNER: Record<TrayCorner, TrayCorner> = {
  "top-start": "top-end",
  "top-end": "bottom-end",
  "bottom-end": "bottom-start",
  "bottom-start": "top-start",
};

// Fixed in a corner, 1rem in, and clear of the home bar on phones. Never wider than the screen.
const floatStyles =
  "fixed z-50 m-4 mb-[max(1rem,env(safe-area-inset-bottom))] w-[min(22rem,calc(100vw-2rem))]";

const headerIconStyles = cn(
  pressStyles,
  "active:scale-90 active:text-butterui-foreground",
  "me-2 grid size-11 shrink-0 cursor-pointer place-items-center rounded-md text-butterui-muted hover:text-butterui-foreground",
  "focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:-outline-offset-2",
);

const headerStyles = cn(
  pressStyles,
  // The header is wide, so a small change is enough.
  "active:scale-98",
  "flex cursor-pointer items-center gap-3 py-2",
  "focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:-outline-offset-2",
);
