/**
 * Diagnostic logging for TabNest.
 *
 * The extension ships quiet: informational traces are gated behind a
 * compile-time constant, so chatty output never reaches users' browser
 * consoles. Warnings and errors are always emitted because they signal
 * real problems the user or an AMO reviewer may need to report.
 *
 * This module is the only place allowed to touch `console` directly
 * (see the ESLint override in `eslint.config.js`).
 */
const DEBUG = false;

/** Informational trace. Only emitted when `DEBUG` is enabled. */
export function logInfo(...args: unknown[]): void {
  if (DEBUG) console.info("[TabNest]", ...args);
}

/** Recoverable problem. Always emitted. */
export function logWarn(...args: unknown[]): void {
  console.warn("[TabNest]", ...args);
}

/** Unexpected failure. Always emitted. */
export function logError(...args: unknown[]): void {
  console.error("[TabNest]", ...args);
}
