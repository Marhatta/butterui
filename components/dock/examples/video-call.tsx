"use client";

import {
  MessageSquareIcon,
  MicIcon,
  MicOffIcon,
  MonitorUpIcon,
  PhoneOffIcon,
  VideoIcon,
  VideoOffIcon,
} from "lucide-react";
import { useState } from "react";
import { Dock, DockItem, DockSeparator } from "@/components/dock/dock";

/**
 * Call controls. Each one is a toggle, so it uses `aria-pressed`, a normal
 * button prop. The label stays the same and `aria-pressed` says whether it's
 * on, so screen readers hear "Mute, pressed". Growth is kept small, because
 * people press these mid-call.
 */
export default function DockVideoCall() {
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [chat, setChat] = useState(false);
  const [left, setLeft] = useState(false);

  if (left) {
    return (
      <div className="flex h-56 flex-col items-center justify-center gap-3 text-sm">
        <p>You left the call.</p>
        <button
          type="button"
          onClick={() => setLeft(false)}
          className="min-h-11 rounded-(--butterui-radius) px-3 underline focus-visible:outline-2 focus-visible:outline-butterui-ring"
        >
          Rejoin
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-56 flex-col items-center justify-end gap-4 pb-2">
      <p className="text-butterui-muted text-sm">
        {muted ? "You're muted." : "You're live."}
      </p>
      <Dock aria-label="Call controls" magnify={1.15} reach={80}>
        <DockItem
          label="Mute"
          icon={muted ? <MicOffIcon /> : <MicIcon />}
          aria-pressed={muted}
          onClick={() => setMuted(!muted)}
        />
        <DockItem
          label="Stop video"
          icon={cameraOff ? <VideoOffIcon /> : <VideoIcon />}
          aria-pressed={cameraOff}
          onClick={() => setCameraOff(!cameraOff)}
        />
        <DockItem
          label="Share screen"
          icon={<MonitorUpIcon />}
          aria-pressed={sharing}
          active={sharing}
          onClick={() => setSharing(!sharing)}
        />
        <DockItem
          label="Chat"
          icon={<MessageSquareIcon />}
          aria-pressed={chat}
          active={chat}
          onClick={() => setChat(!chat)}
        />
        <DockSeparator />
        <DockItem
          label="Leave call"
          icon={<PhoneOffIcon />}
          onClick={() => setLeft(true)}
          className="bg-butterui-danger text-butterui-surface hover:bg-butterui-danger"
        />
      </Dock>
    </div>
  );
}
