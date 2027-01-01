import {
  PanelHeader,
  type PanelHeaderProps,
} from "@/components/butterui/panel-header";

/** The title of the panel. */
export function ChangelogHeader(
  props: Omit<PanelHeaderProps, "title" | "children">,
) {
  return <PanelHeader {...props} title="What's new" />;
}
