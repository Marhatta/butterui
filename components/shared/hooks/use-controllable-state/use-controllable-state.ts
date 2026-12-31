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
  const [internalValue, setInternalValue] = useState(defaultValue);
  const currentValue = value ?? internalValue;

  function setValue(next: Value) {
    if (value === undefined) setInternalValue(next);
    try {
      onChange?.(next);
    } catch (error) {
      // Components can call this from an effect, where React would take your
      // whole app off the page. Your error tracking still hears about it.
      reportError(error);
    }
  }

  return [currentValue, setValue] as const;
}
