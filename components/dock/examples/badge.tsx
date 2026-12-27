import { CalendarIcon, MailIcon, MessageSquareIcon } from "lucide-react";
import { Dock, DockBadge, DockItem } from "@/components/dock/dock";

export default function DockBadgeExample() {
  return (
    <Dock aria-label="Apps">
      <DockItem
        label="Mail"
        icon={<MailIcon />}
        // Screen readers hear "Mail, 3 unread".
        badge={
          <DockBadge>
            3<span className="sr-only"> unread</span>
          </DockBadge>
        }
      />
      <DockItem label="Messages" icon={<MessageSquareIcon />} badge="99+" />
      <DockItem
        label="Calendar"
        icon={<CalendarIcon />}
        // Any color, for this badge only.
        badge={<DockBadge className="bg-blue-600 text-white">New</DockBadge>}
      />
    </Dock>
  );
}
