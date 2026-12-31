"use client";

import { Volume2Icon, VolumeXIcon } from "lucide-react";
import { useRef, useState } from "react";
import { NotificationInbox } from "@/components/notification-inbox/notification-inbox";
import { ExampleButton, ExampleFrame } from "./parts/example-frame";
import {
  newNotification,
  sampleNotifications,
} from "./parts/sample-notifications";
import { useFakeInbox } from "./parts/use-fake-inbox";

/** Plays a sound when something new arrives, if people turned it on. */
export default function NotificationSound() {
  const inbox = useFakeInbox(sampleNotifications);
  const [soundOn, setSoundOn] = useState(false);
  const ding = useRef<HTMLAudioElement | null>(null);

  function playDing() {
    // Loads the file the first time it's needed, then uses it again.
    ding.current ??= new Audio("/examples/notification-inbox/ding.mp3");
    // From the start, for two that arrive close together.
    ding.current.currentTime = 0;
    // The browser may block sound until people click or type on the page.
    ding.current.play().catch(() => {});
  }

  function toggleSound() {
    setSoundOn(!soundOn);
    // Lets people hear what they turned on.
    if (!soundOn) playDing();
  }

  // Your app calls this when your server sends a new one.
  function onNew() {
    inbox.add(newNotification());
    if (soundOn) playDing();
  }

  return (
    <ExampleFrame
      title="Support"
      bell={
        <NotificationInbox
          notifications={inbox.notifications}
          onReadChange={inbox.setRead}
          onRemovedChange={inbox.setRemoved}
        />
      }
    >
      <div className="flex flex-wrap justify-center gap-2">
        <ExampleButton onClick={toggleSound}>
          <span className="flex items-center gap-2">
            {soundOn ? (
              <Volume2Icon aria-hidden className="size-4" />
            ) : (
              <VolumeXIcon aria-hidden className="size-4" />
            )}
            {soundOn ? "Sound is on" : "Turn on sound"}
          </span>
        </ExampleButton>
        <ExampleButton onClick={onNew}>Send a notification</ExampleButton>
      </div>
    </ExampleFrame>
  );
}
