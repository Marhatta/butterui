import { useState } from "react";

/**
 * A value that works both ways. Pass `value` and you control it. Leave it out
 * and the hook keeps it for you, starting at `defaultValue`.
 */
export function useControllableState<Value>(
  value: Value | undefined,
  defaultValue: Value,
  onChange?: (value: Value) => void,
) {
  const [kept, setKept] = useState(defaultValue);
  const current = value ?? kept;

  function set(next: Value) {
    if (value === undefined) setKept(next);
    onChange?.(next);
  }

  return [current, set] as const;
}
