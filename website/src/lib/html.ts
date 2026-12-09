/**
 * A tiny, dependency-free HTML builder.
 *
 * Security model: anything interpolated into `html` is escaped unless it
 * is explicitly wrapped in `raw()`. Static markup written by hand uses
 * `raw()`, and every value that comes from data (titles, dates, tab
 * names, user-facing strings) is interpolated normally and therefore
 * escaped. This keeps the generator injection-safe by default.
 */

export class RawHtml {
  constructor(readonly value: string) {}
}

/** Mark a string as trusted markup. Use only for hand-written templates. */
export function raw(value: string): RawHtml {
  return new RawHtml(value);
}

export type HtmlValue =
  | string
  | number
  | RawHtml
  | null
  | undefined
  | false
  | HtmlValue[];

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderValue(value: HtmlValue): string {
  if (value === null || value === undefined || value === false) return "";
  if (Array.isArray(value)) return value.map(renderValue).join("");
  if (value instanceof RawHtml) return value.value;
  if (typeof value === "number") return String(value);
  if (typeof value === "function") {
    throw new TypeError(
      "html: a function was interpolated instead of being called (did you mean icon(16)?)",
    );
  }
  return escapeHtml(value);
}

/**
 * Tagged template literal that interpolates safely.
 *
 *   html`<p>${dangerousText}</p>`            // escaped
 *   html`<div>${raw(childTemplate)}</div>`   // trusted child
 */
export function html(strings: TemplateStringsArray, ...values: HtmlValue[]): RawHtml {
  let out = strings[0] ?? "";
  values.forEach((value, index) => {
    out += renderValue(value);
    out += strings[index + 1] ?? "";
  });
  return new RawHtml(out);
}

/** Join rendered fragments; `null`/`false` entries are dropped. */
export function joinHtml(parts: HtmlValue[]): RawHtml {
  return new RawHtml(parts.map(renderValue).join(""));
}

/** Render a fragment to a string (top-level page output). */
export function renderToString(fragment: RawHtml): string {
  return fragment.value;
}

/** Conditional fragment helper. */
export function when(condition: unknown, fragment: () => RawHtml): RawHtml | null {
  return condition ? fragment() : null;
}
