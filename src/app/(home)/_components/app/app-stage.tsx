"use client";

import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { TextLink } from "@/shell/links";
import { COMPONENTS_URL } from "@/shell/links-data";
import site from "@/shell/site.module.css";
import { useCalm } from "../calm";
import { ApartContext, apartStyle } from "./apart";
import styles from "./app.module.css";
import stage from "./stage.module.css";

// Loaded after the page, so the headline never waits for it. The window has a
// fixed height, so nothing moves when it arrives.
const AppWindow = dynamic(() => import("./app-window"), { ssr: false });

/**
 * An app that stays in place while people scroll. The app itself fades away,
 * and only its ButterUI components are left, each with its name.
 *
 * All of it hangs on one number, `--apart`, from 0 (the whole app) to 1 (only
 * the parts). The CSS does the rest. With reduced motion a switch does it.
 *
 * New components don't have to go in here: the gallery is the place that shows
 * them all.
 */
export function AppStage() {
  const { calm } = useCalm();
  const [showParts, setShowParts] = useState(false);

  const track = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: track,
    // Ends one screen early, when the next section starts to cover the app.
    offset: ["start start", "end 2"],
  });
  // All of it stays for a moment, fades, and then the parts stay for a while.
  const target = useTransform(scrollYProgress, [0.12, 0.68], [0, 1]);
  // Follows the scroll a little behind it, so a mouse wheel doesn't make it jump.
  const scrolled = useSpring(target, {
    stiffness: 140,
    damping: 28,
    mass: 0.6,
  });
  // Elements get a copy. Motion writes the current number back into a value when
  // an element mounts, and on the spring itself that would stop it halfway.
  const shown = useTransform(scrolled, (now) => now);
  const apart = calm ? Number(showParts) : shown;

  // The names can be pressed only while they can be seen.
  const [isApart, setIsApart] = useState(false);
  useMotionValueEvent(scrolled, "change", (now) => setIsApart(now > 0.5));

  return (
    <section
      ref={track}
      aria-label="An app made with ButterUI"
      className={stage.track}
    >
      <div
        // Starts over when `calm` changes, because Motion keeps following the
        // scroll once it has been given a moving value.
        key={String(calm)}
        className={cn(site.wrap, stage.pin)}
        data-apart={(calm ? showParts : isApart) || undefined}
      >
        <motion.div
          className={stage.words}
          style={apartStyle(calm ? 1 : shown)}
        >
          <h2>
            Your UI kit has the buttons and inputs. ButterUI has what comes
            next.
          </h2>
          <p>Each one has its own page, with live examples and the code.</p>
          <TextLink href={COMPONENTS_URL}>See all components</TextLink>
        </motion.div>
        <div className={stage.space}>
          <motion.div
            className={cn("dark", styles.window)}
            style={apartStyle(apart)}
          >
            <ApartContext.Provider value={apart}>
              <AppWindow />
            </ApartContext.Provider>
          </motion.div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={showParts}
          onClick={() => setShowParts(!showParts)}
          className={stage.switch}
        >
          <span aria-hidden="true" />
          Show the parts
        </button>
      </div>
    </section>
  );
}
