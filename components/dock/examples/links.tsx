import { BookOpenIcon, HouseIcon, PenLineIcon } from "lucide-react";
import { Dock, DockItem } from "@/components/dock/dock";

export default function DockLinks() {
  return (
    <nav aria-label="Main">
      <Dock aria-label="Site">
        <DockItem label="Home" icon={<HouseIcon />} href="#home" active />
        <DockItem label="Docs" icon={<BookOpenIcon />} href="#docs" />
        <DockItem label="Blog" icon={<PenLineIcon />} href="#blog" />
      </Dock>
    </nav>
  );
}
