// The same error can come back on every frame. This remembers which ones were
// already sent to your error tracking, so each one is only sent once.
const reportedErrors = new Set<string>();

/**
 * Runs something from a step, such as `prepare` or a selector. If that fails, the
 * tour goes on with `fallback`. Without this, React would take your whole app off
 * the page because of one mistake in a tour. Your error tracking still hears
 * about it.
 */
export function safely<Result>(run: () => Result, fallback: Result): Result {
  try {
    return run();
  } catch (error) {
    if (!reportedErrors.has(String(error))) {
      reportedErrors.add(String(error));
      reportError(error);
    }
    return fallback;
  }
}
