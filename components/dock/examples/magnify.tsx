import {
  CalendarIcon,
  FolderIcon,
  ImageIcon,
  MailIcon,
  MusicIcon,
} from "lucide-react";
import { Dock, DockItem } from "@/components/dock/dock";

const APPS = [
  { name: "Files", icon: <FolderIcon /> },
  { name: "Mail", icon: <MailIcon /> },
  { name: "Calendar", icon: <CalendarIcon /> },
  { name: "Photos", icon: <ImageIcon /> },
  { name: "Music", icon: <MusicIcon /> },
];

const DOCKS = [
  {
    name: "Default: magnify 1.3, reach 100",
    magnify: undefined,
    reach: undefined,
  },
  { name: "Subtle: magnify 1.15, reach 80", magnify: 1.15, reach: 80 },
  { name: "Off: magnify 1", magnify: 1, reach: undefined },
];

export default function DockMagnify() {
  return (
    <div className="flex flex-col items-center gap-14 pt-12">
      {DOCKS.map(({ name, magnify, reach }) => (
        <div key={name} className="flex flex-col items-center gap-2">
          <Dock aria-label={name} magnify={magnify} reach={reach}>
            {APPS.map((app) => (
              <DockItem key={app.name} label={app.name} icon={app.icon} />
            ))}
          </Dock>
          <p className="text-butterui-muted text-xs">{name}</p>
        </div>
      ))}
    </div>
  );
}
