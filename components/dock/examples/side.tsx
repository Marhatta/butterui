import { CalendarIcon, FolderIcon, MailIcon, MusicIcon } from "lucide-react";
import { Dock, DockItem, DockSeparator } from "@/components/dock/dock";

export default function DockSide() {
  return (
    <div className="flex w-full items-center justify-between px-4">
      <Dock aria-label="Apps on the left" side="left">
        <DockItem label="Files" icon={<FolderIcon />} active />
        <DockItem label="Mail" icon={<MailIcon />} />
        <DockSeparator />
        <DockItem label="Calendar" icon={<CalendarIcon />} />
      </Dock>
      <Dock aria-label="Apps on the right" side="right">
        <DockItem label="Music" icon={<MusicIcon />} active />
        <DockItem label="Mail" icon={<MailIcon />} />
        <DockItem label="Calendar" icon={<CalendarIcon />} />
      </Dock>
    </div>
  );
}
