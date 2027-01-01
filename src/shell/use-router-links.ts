import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";

/** Opens a component's links without loading the whole page again. */
export function useRouterLinks() {
  const router = useRouter();

  return (href: string, event: MouseEvent) => {
    // Leaves "open in a new tab" to the browser.
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    router.push(href);
  };
}
