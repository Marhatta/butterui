import {
  AtSignIcon,
  BriefcaseIcon,
  FileTextIcon,
  HouseIcon,
  PenLineIcon,
} from "lucide-react";
import { Dock, DockItem, DockSeparator } from "@/components/dock/dock";

/** A personal site's menu, made only of links with the required props. */
export default function DockPortfolio() {
  return (
    <div className="flex h-56 items-end justify-center pb-2">
      {/* `nav` makes it a landmark, so screen readers can jump to it. */}
      <nav aria-label="Main">
        <Dock aria-label="Menu">
          <DockItem label="Home" icon={<HouseIcon />} href="#home" />
          <DockItem label="Work" icon={<BriefcaseIcon />} href="#work" />
          <DockItem label="Writing" icon={<PenLineIcon />} href="#writing" />
          <DockSeparator />
          <DockItem label="Résumé" icon={<FileTextIcon />} href="#resume" />
          <DockItem
            label="Email me"
            icon={<AtSignIcon />}
            href="mailto:hello@example.com"
          />
        </Dock>
      </nav>
    </div>
  );
}
