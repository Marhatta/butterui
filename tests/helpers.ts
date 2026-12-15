import { act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { expect, vi } from "vitest";

/** A clock the test controls, for delays. Returns a user that works with it. */
export function fakeClock() {
  vi.useFakeTimers();
  // Testing Library only moves fake timers it thinks are Jest's.
  vi.stubGlobal("jest", { advanceTimersByTime: vi.advanceTimersByTime });
  return userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTime(ms) });
}

export const passTime = (ms: number) => act(() => vi.advanceTimersByTime(ms));

/**
 * Renders on a "server", then takes over in the "browser". Fails if React finds
 * a difference. `inBrowser` changes what only a browser would know.
 */
export async function expectServerMatch(ui: ReactNode, inBrowser: () => void) {
  const container = document.createElement("div");
  // Motion warns that layout effects do nothing on a server. That is expected
  // here, so only the server render is silenced, never the hydration below.
  const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
  container.innerHTML = renderToString(ui);
  quiet.mockRestore();
  document.body.append(container);
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  const onRecoverableError = vi.fn();

  inBrowser();
  const root = await act(async () =>
    hydrateRoot(container, ui, { onRecoverableError }),
  );

  expect(error).not.toHaveBeenCalled();
  expect(onRecoverableError).not.toHaveBeenCalled();
  act(() => root.unmount());
  container.remove();
}
