/**
 * Inline SVG icons. Inlined (not sprite/font) so they inherit
 * `currentColor`, add zero requests and cannot fail to load.
 */

import { html, raw } from "../lib/html.js";

type Icon = ReturnType<typeof html>;

type IconFactory = (size?: number) => Icon;

/** Build a stroke-icon factory so callers can choose the pixel size. */
const box = (paths: string, defaultSize = 24): IconFactory => (size = defaultSize) => html`<svg
  viewBox="0 0 24 24"
  width="${size}"
  height="${size}"
  fill="none"
  stroke="currentColor"
  stroke-width="1.8"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
  focusable="false"
>${raw(paths)}</svg>`;

export const icons = {
  logo: ((size = 20): Icon => html`<svg
    viewBox="0 0 24 24"
    width="${size}"
    height="${size}"
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <rect x="2" y="4" width="14" height="14" rx="3.2" fill="currentColor" opacity="0.42" />
    <rect x="8" y="8" width="14" height="14" rx="3.2" fill="currentColor" />
  </svg>`) as IconFactory,

  search: box('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>'),
  tab: box('<rect x="3" y="5" width="18" height="15" rx="2.5"/><path d="M3 9h18"/>'),
  copy: box('<rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3"/>'),
  lock: box('<rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'),
  layers: box('<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/>'),
  pin: box('<path d="M12 17v5"/><path d="M9 3h6l-1 7 3.5 3.5H6.5L10 10 9 3Z"/>'),
  volume: box('<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M16 9a4 4 0 0 1 0 6"/>'),
  clock: box('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>'),
  shield: box('<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3Z"/>'),
  sparkles: box('<path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><path d="m6.5 6.5 2 2M15.5 15.5l2 2M17.5 6.5l-2 2M8.5 15.5l-2 2"/>'),
  keyboard: box('<rect x="2" y="6" width="20" height="12" rx="2.5"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8"/>'),
  palette: box('<path d="M12 3a9 9 0 1 0 0 18h1.5a2.5 2.5 0 0 0 0-5H12a2 2 0 0 1 0-4h4a4 4 0 0 0 0-8h-4Z"/><path d="M7.5 8.5h.01M9.5 13h.01"/>'),
  globe: box('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18Z"/>'),
  download: box('<path d="M12 3v12"/><path d="m7 11 5 5 5-5"/><path d="M5 21h14"/>'),
  check: box('<path d="m4 12.5 5 5L20 6.5"/>', 16),
  arrowRight: box('<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>', 16),
  arrowUpRight: box('<path d="M7 17 17 7"/><path d="M8 7h9v9"/>', 16),
  mail: box('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/>'),
  bug: box('<circle cx="12" cy="13" r="6"/><path d="M12 7V4M6 10 3.5 8.5M18 10l2.5-1.5M6 16l-2.5 1.5M18 16l2.5 1.5M9 4.5 10.5 7M15 4.5 13.5 7"/>'),
  lightbulb: box('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3Z"/>'),
  help: box('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6"/><path d="M12 17.5h.01"/>'),
  puzzle: box('<path d="M9 4.5a2 2 0 1 1 4 0V6h2.5a2 2 0 0 1 2 2v2.5H19a2 2 0 1 1 0 4h-1.5V18a2 2 0 0 1-2 2H13v-1.5a2 2 0 1 0-4 0V20H6a2 2 0 0 1-2-2v-2.5h1.5a2 2 0 1 0 0-4H4V8a2 2 0 0 1 2-2h3V4.5Z"/>'),
  menu: box('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  close: box('<path d="M6 6l12 12M18 6 6 18"/>'),
  sun: box('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/>'),
  moon: box('<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"/>'),
  github: ((size = 20): Icon => html`<svg
    viewBox="0 0 24 24"
    width="${size}"
    height="${size}"
    fill="currentColor"
    aria-hidden="true"
    focusable="false"
  >
    <path
      d="M12 .5C5.7.5.6 5.6.6 11.9c0 5 3.3 9.3 7.8 10.8.6.1.8-.2.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.1.1 1.7 1.1 1.7 1.1 1 1.7 2.7 1.2 3.3.9.1-.7.4-1.2.7-1.5-2.5-.3-5.1-1.3-5.1-5.7 0-1.3.4-2.3 1.1-3.1-.1-.3-.5-1.5.1-3 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0C17.2 4.6 18.2 5 18.2 5c.6 1.5.2 2.7.1 3 .7.8 1.1 1.8 1.1 3.1 0 4.4-2.6 5.4-5.1 5.7.4.4.8 1.1.8 2.2v3.3c0 .4.2.7.8.6a11.4 11.4 0 0 0 7.8-10.8C23.4 5.6 18.3.5 12 .5Z"
    />
  </svg>`) as IconFactory,
} as const;
