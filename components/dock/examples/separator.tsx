import { FolderIcon, MailIcon, SettingsIcon, Trash2Icon } from "lucide-react";
import { Dock, DockItem, DockSeparator } from "@/components/dock/dock";

export default function DockGroups() {
  return (
    <Dock aria-label="Apps">
      <DockItem label="Mail" icon={<MailIcon />} />
      <DockItem label="Files" icon={<FolderIcon />} />
      <DockSeparator />
      <DockItem label="Settings" icon={<SettingsIcon />} />
      <DockItem label="Trash" icon={<Trash2Icon />} />
    </Dock>
  );
}
