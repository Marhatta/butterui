"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  type ComponentPropsWithoutRef,
  forwardRef,
  type MouseEvent,
  type ReactNode,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import {
  butterSpring,
  reducedMotionFallback,
} from "@/components/butterui/butter-motion";
import { useControllableState } from "@/components/butterui/hooks/use-controllable-state";
import { cn } from "@/lib/utils";
import { CORNERS } from "./task-tray-corners";
import { TaskTrayHeader } from "./task-tray-header";
import { CloseButton, MoveButton } from "./task-tray-header-buttons";
import { TaskTrayList } from "./task-tray-list";
import {
  countTasks,
  overallPercentOf,
  overallStatusOf,
} from "./task-tray-progress";
import { summarize } from "./task-tray-summary";
import type {
  Task,
  TaskCounts,
  TaskHandlers,
  TaskStatus,
  TrayCorner,
} from "./task-tray-types";
import { useAutoCollapse } from "./use-auto-collapse";
import { useAutoDismiss } from "./use-auto-dismiss";
import { useCornerDrag } from "./use-corner-drag";
import { useCornerRadius } from "./use-corner-radius";
import { useTrayInUse } from "./use-tray-in-use";

export type { Task, TaskCounts, TaskStatus, TrayCorner };

type TaskTrayOwnProps = TaskHandlers & {
  /** The tasks to show, in order. Your app owns this list. */
  tasks: Task[];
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
      style,
      hidden,
      ...props
    },
    ref,
  ) {
    const reducedMotion = Boolean(useReducedMotion());
    const transition = reducedMotion ? reducedMotionFallback : butterSpring;
    const section = useRef<HTMLElement | null>(null);
    // The app's `ref` gets the same element.
    useImperativeHandle<HTMLElement | null, HTMLElement | null>(
      ref,
      () => section.current,
      [],
    );
    const [isOpen, setOpen] = useControllableState(
      open,
      defaultOpen,
      onOpenChange,
    );
    const [currentCorner, setCorner] = useControllableState(
      corner,
      defaultCorner,
      onCornerChange,
    );

    const hasTasks = tasks.length > 0;
    const counts = countTasks(tasks);
    const { title, detail } = summary(counts);
    const isAllDone =
      hasTasks && counts.success + counts.canceled === counts.total;

    function closeAll() {
      for (const task of tasks) onDismiss?.(task);
    }

    const drag = useCornerDrag({
      enabled: draggable,
      ref: section,
      setCorner,
      reducedMotion,
    });
    useAutoCollapse({
      enabled: autoCollapse,
      tray: section,
      counts,
      isOpen,
      setOpen,
    });
    useAutoDismiss({
      enabled: autoDismiss && Boolean(onDismiss),
      isAllDone,
      isInUse: useTrayInUse(section, !hasTasks),
      dismiss: closeAll,
    });

    // Stays shown while the surface fades out, then hides.
    const [isGone, setIsGone] = useState(!hasTasks);
    if (hasTasks && isGone) setIsGone(false);

    const radius = useCornerRadius(section, isOpen);
    // The shape only animates when one of these changes. Moving a draggable
    // tray to another corner changes none, so the surface moves with the tray
    // instead of animating from where it was.
    const shapeKey = `${isOpen} ${Object.values(counts).join(" ")}`;

    function handleHeaderPress(event: MouseEvent) {
      // The click that ends a drag. `detail` is 0 for a keyboard press, which is
      // never the end of one.
      if (drag.wasDragged() && event.detail > 0) return;
      setOpen(!isOpen);
    }

    const isAtEnd = draggable ? currentCorner.endsWith("end") : align === "end";

    return (
      <motion.section
        aria-label="Tasks"
        {...props}
        {...drag.dragProps}
        // Keeps your own style. The drag adds its offset to it.
        style={{ ...style, ...drag.dragProps.style }}
        ref={section}
        hidden={isGone || hidden}
        tabIndex={-1}
        data-open={isOpen || undefined}
        data-corner={draggable ? currentCorner : undefined}
        className={cn(
          "group/tray flex flex-col outline-none",
          cornerStyles,
          isAtEnd ? "items-end" : "items-start",
          draggable && [floatStyles, CORNERS[currentCorner].className],
          className,
        )}
      >
        {/*
         * One surface that changes shape: a small pill when closed, a panel
         * when open. `layout` animates the change with transforms. Motion keeps
         * the corners round while it scales, because the radius is in `style`.
         */}
        <AnimatePresence initial={false} onExitComplete={() => setIsGone(true)}>
          {hasTasks && (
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
                <TaskTrayHeader
                  status={overallStatusOf(counts)}
                  percent={overallPercentOf(tasks)}
                  title={title}
                  detail={detail}
                  isRunning={counts.queued + counts.pending + counts.paused > 0}
                  isOpen={isOpen}
                  onPress={handleHeaderPress}
                  startDrag={drag.startDrag}
                />
                {/* Nothing left to watch, so the whole tray can go. Failed tasks keep it open. */}
                {onDismiss && isAllDone && (
                  <CloseButton
                    onClick={closeAll}
                    className={cn(!isOpen && "-ms-2 me-1")}
                  />
                )}
                {draggable && isOpen && (
                  <MoveButton corner={currentCorner} onMove={drag.moveTo} />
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

const surfaceStyles = cn(
  "overflow-hidden border border-butterui-border bg-butterui-surface text-butterui-foreground shadow-md",
  // The tray itself takes focus after Dismiss. Its ring shows on the surface.
  "group-focus-visible/tray:outline-2 group-focus-visible/tray:outline-butterui-ring group-focus-visible/tray:outline-offset-2",
);

// Follows your radius, and stops before the corners get too big for the text.
const cornerStyles =
  "rounded-(--corner) [--corner:min(calc(var(--butterui-radius)*2),1.5rem)]";

// Fixed in a corner, 1rem in, and clear of the home bar on phones. Never wider than the screen.
const floatStyles =
  "fixed z-50 m-4 mb-[max(1rem,env(safe-area-inset-bottom))] w-[min(22rem,calc(100vw-2rem))]";
