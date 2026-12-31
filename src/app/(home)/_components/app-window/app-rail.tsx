import {
  ChartColumnIcon,
  FolderIcon,
  HouseIcon,
  ListChecksIcon,
  SettingsIcon,
} from "lucide-react";
import { useState } from "react";
import { Dock, DockItem, DockSeparator } from "@/components/dock/dock";

const PAGES = [
  { name: "Home", icon: <HouseIcon /> },
  { name: "Tasks", icon: <ListChecksIcon /> },
  { name: "Files", icon: <FolderIcon /> },
  { name: "Reports", icon: <ChartColumnIcon /> },
];

/** The app's main menu: a dock on its side. */
export function AppRail() {
  const [page, setPage] = useState("Tasks");

  return (
    <Dock aria-label="Main menu" side="left" magnify={1.25} reach={90}>
      {PAGES.map(({ name, icon }) => (
        <DockItem
          key={name}
          label={name}
          icon={icon}
          active={page === name}
          onClick={() => setPage(name)}
        />
      ))}
      <DockSeparator />
      <DockItem
        label="Settings"
        icon={<SettingsIcon />}
        active={page === "Settings"}
        onClick={() => setPage("Settings")}
      />
    </Dock>
  );
}
