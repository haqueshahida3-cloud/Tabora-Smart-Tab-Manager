/**
 * Features page. Every feature listed is implemented in the shipped
 * extension (v0.1.0); nothing from later phases is presented as available.
 */

import { html, raw, type HtmlValue } from "../lib/html.js";
import { renderPage, type PageMeta } from "../components/layout.js";
import { icons } from "../components/icons.js";
import { ctaBand, pageHeader, sectionHeading } from "../components/sections.js";
import { href } from "../lib/site.js";

const meta: PageMeta = {
  path: "features/",
  title: "Features",
  description:
    "Every TabNest feature in detail: instant tab search, duplicate cleanup, named sessions, save-all-and-close, recently closed tabs, themes, languages and keyboard shortcuts.",
  priority: "0.9",
  changefreq: "monthly",
};

interface FeatureBlock {
  id: string;
  icon: keyof typeof icons;
  eyebrow: string;
  title: string;
  body: string;
  points: string[];
}

const BLOCKS: FeatureBlock[] = [
  {
    id: "search",
    icon: "search",
    eyebrow: "Find anything",
    title: "Instant search across every open tab",
    body: "Stop clicking through a strip of favicons. TabNest shows every open tab in one list and filters it as you type, matching both the page title and the URL.",
    points: [
      "Matches titles and URLs, case-insensitively",
      "Works with Bangla text as well as English",
      "Press Ctrl+K from anywhere in the popup to focus the search box",
      "Escape clears the search and returns to the full list",
    ],
  },
  {
    id: "duplicates",
    icon: "copy",
    eyebrow: "Clean up",
    title: "Duplicate tabs found and cleared in one click",
    body: "The same article opened five times is the most common way a tab bar becomes unusable. TabNest compares your tabs by URL and tells you exactly how many extra copies you have.",
    points: [
      "A banner shows the number of extra copies, not just “duplicates found”",
      "One click closes the extras and keeps a single copy of each URL",
      "Asks for confirmation before closing anything",
      "Internal Firefox pages are ignored rather than risked",
    ],
  },
  {
    id: "tab-actions",
    icon: "pin",
    eyebrow: "Direct control",
    title: "Pin, mute, duplicate and reorder without hunting",
    body: "Every row in the popup has the actions you actually use, right where the tab is listed — no right-click menus, no dragging in a crowded tab strip.",
    points: [
      "Pin or unpin, mute or unmute, and duplicate a tab",
      "Move a tab left or right in one click",
      "Go straight to any tab from the list",
      "Close a tab with its own button or with Ctrl+W on the focused row",
    ],
  },
  {
    id: "sessions",
    icon: "layers",
    eyebrow: "Save your place",
    title: "Named sessions you can reopen later",
    body: "Save the current set of tabs as a named session — “Client research”, “Monday morning” — and restore all of it whenever you need it again.",
    points: [
      "Give each session a name you will recognise later",
      "Restore every tab from a session in one action",
      "Delete sessions you no longer need",
      "Export all sessions to a JSON file and import them on another profile",
      "Imported files are validated before anything is stored",
    ],
  },
  {
    id: "save-all-close",
    icon: "shield",
    eyebrow: "Data safety",
    title: "Save all & close, without the fear",
    body: "Bulk-closing tabs is the most dangerous thing a tab manager can do. TabNest is built so that the save always happens first and failure means nothing is closed.",
    points: [
      "Your session is written to storage before a single tab is closed",
      "You are asked to confirm, with the exact number of tabs",
      "Your active tab stays open so the window is never empty",
      "The whole set can be restored later from Saved sessions",
    ],
  },
  {
    id: "restore",
    icon: "clock",
    eyebrow: "Recovery",
    title: "Recently closed and previous-session restore",
    body: "Closed something by accident? The Recently closed list reopens it. Something bigger went wrong? Restore the automatic backup of your tabs.",
    points: [
      "Recently closed tabs come from Firefox's own session list",
      "An automatic backup of your tabs is kept and refreshed at startup",
      "Restore the whole previous set in one click",
      "Alt+Shift+R reopens the most recently closed tab from anywhere",
    ],
  },
];

function block(feature: FeatureBlock, index: number): HtmlValue {
  const icon = icons[feature.icon];
  const reversed = index % 2 === 1;

  return html`<section class="section" id="${feature.id}">
    <div class="container">
      <div
        class="grid grid--2"
        style="align-items:center;gap:clamp(2rem,5vw,4rem);direction:${reversed
          ? "rtl"
          : "ltr"};text-align:left"
      >
        <div style="direction:ltr" data-reveal>
          <p class="eyebrow">${icon(14)} ${feature.eyebrow}</p>
          <h2>${feature.title}</h2>
          <p class="lead">${feature.body}</p>
          <ul style="margin-bottom:0">
            ${raw(feature.points.map((point) => html`<li>${point}</li>`.value).join(""))}
          </ul>
        </div>
        <div class="card" style="direction:ltr" data-reveal>
          <h3 style="display:flex;align-items:center;gap:0.6rem">
            <span class="card__icon" style="margin:0;width:34px;height:34px"
              >${icon(18)}</span
            >
            In practice
          </h3>
          <p class="small muted">${feature.eyebrow} — available now in TabNest 0.1.0.</p>
          <ul class="badge-row">
            <li><span class="badge badge--ok">Shipped</span></li>
            <li><span class="badge">Firefox 109+</span></li>
            <li><span class="badge">Local only</span></li>
          </ul>
        </div>
      </div>
    </div>
  </section>`;
}

export function render(): { meta: PageMeta; body: string } {
  const body = html`${pageHeader({
    eyebrow: "Features",
    title: "Everything TabNest does — in detail",
    lead: "Ten focused tools for the way tabs actually get out of hand. Everything on this page is implemented and shipping today; nothing here is a preview of a future release.",
  })}

  <section class="section" style="padding-top:0">
    <div class="container">
      <div class="table-wrap">
        <table>
          <caption class="visually-hidden">TabNest feature summary</caption>
          <thead>
            <tr>
              <th scope="col">Feature</th>
              <th scope="col">What it gives you</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Tab list &amp; search</td>
              <td>Every open tab in one searchable list</td>
              <td><span class="badge badge--ok">Shipped</span></td>
            </tr>
            <tr>
              <td>Duplicate cleanup</td>
              <td>Find and close repeated URLs safely</td>
              <td><span class="badge badge--ok">Shipped</span></td>
            </tr>
            <tr>
              <td>Named sessions</td>
              <td>Save, restore, export and import tab sets</td>
              <td><span class="badge badge--ok">Shipped</span></td>
            </tr>
            <tr>
              <td>Save all &amp; close</td>
              <td>Bulk close with a guaranteed backup first</td>
              <td><span class="badge badge--ok">Shipped</span></td>
            </tr>
            <tr>
              <td>Recently closed</td>
              <td>Reopen tabs from Firefox's session list</td>
              <td><span class="badge badge--ok">Shipped</span></td>
            </tr>
            <tr>
              <td>Previous session</td>
              <td>Restore the automatic backup of your tabs</td>
              <td><span class="badge badge--ok">Shipped</span></td>
            </tr>
            <tr>
              <td>Badge, themes, languages</td>
              <td>Tab count, dark/light/system, English &amp; Bangla</td>
              <td><span class="badge badge--ok">Shipped</span></td>
            </tr>
            <tr>
              <td>Tab groups &amp; bookmarks</td>
              <td>Structure beyond a flat list</td>
              <td><span class="badge">Planned — phase 2</span></td>
            </tr>
            <tr>
              <td>Suspension, notes, focus mode</td>
              <td>Memory savings and deep-work tools</td>
              <td><span class="badge">Planned — phase 3</span></td>
            </tr>
            <tr>
              <td>Dashboard &amp; side panel</td>
              <td>A wider view of your browsing</td>
              <td><span class="badge">Planned — phase 4</span></td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="small muted" style="margin-top:0.8rem">
        Planned features are described on the <a href="${href("roadmap/")}">roadmap</a> and may change.
      </p>
    </div>
  </section>

  ${BLOCKS.map((feature, index) => block(feature, index))}

  <section class="section section--soft">
    <div class="container">
      ${sectionHeading({
        eyebrow: "Under the hood",
        title: "Built for Firefox, built to be checked",
        lead: "TabNest is Firefox-only on purpose, and its privacy claims are structural rather than promises.",
        center: true,
      })}
      <div class="grid grid--4" style="margin-top:2rem">
        ${raw(
          [
            ["Firefox 109+", "Manifest V3, Firefox APIs only — no Chrome code paths."],
            ["3 permissions", "tabs, sessions, storage. No website access at all."],
            ["0 requests", "No networking code exists in the extension."],
            ["100% local", "Sessions and settings never leave your device."],
          ]
            .map(
              ([title, body]) => html`<article class="card" data-reveal>
                <h3>${title}</h3>
                <p class="small muted" style="margin-bottom:0">${body}</p>
              </article>`.value,
            )
            .join(""),
        )}
      </div>
    </div>
  </section>

  ${ctaBand({
    title: "See it with your own tabs",
    body: "Install TabNest in under a minute — no account, no configuration, no data leaving your machine.",
    secondaryHref: "/faq/",
    secondaryLabel: "Read the FAQ",
  })}`;

  return { meta, body: renderPage({ meta, body }) };
}
