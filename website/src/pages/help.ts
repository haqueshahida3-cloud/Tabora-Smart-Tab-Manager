/**
 * Help / troubleshooting. Every item here corresponds to a real behaviour
 * in the extension (restricted pages, the previous-session backup being a
 * backup, the active tab being kept on bulk close, temporary installs
 * disappearing on restart).
 */

import { html, raw, type HtmlValue } from "../lib/html.js";
import { renderPage, type PageMeta } from "../components/layout.js";
import { ctaBand, pageHeader } from "../components/sections.js";
import { SITE, href } from "../lib/site.js";

const meta: PageMeta = {
  path: "help/",
  title: "Help & troubleshooting",
  description:
    "Fix common TabNest problems: missing toolbar button, tabs that cannot be managed, shortcuts not working, and how to back up or export your sessions.",
  priority: "0.7",
  changefreq: "monthly",
};

interface Topic {
  id: string;
  title: string;
  symptom: string;
  steps: string[];
}

const TOPICS: Topic[] = [
  {
    id: "no-button",
    title: "I installed TabNest but cannot see the button",
    symptom:
      "Firefox puts newly installed extensions in the extensions (puzzle-piece) menu instead of the toolbar.",
    steps: [
      "Click the puzzle-piece icon at the right end of the toolbar.",
      "Find TabNest in the list and click the gear icon beside it.",
      "Choose “Pin to Toolbar”.",
      "Alternatively, press Alt+Shift+T — this opens TabNest whether or not the button is pinned.",
    ],
  },
  {
    id: "temporary-gone",
    title: "TabNest disappeared after restarting Firefox",
    symptom:
      "Extensions loaded through about:debugging are temporary by design and Firefox removes them on restart.",
    steps: [
      "This is expected behaviour for a temporary add-on, not a bug.",
      "Reload it from about:debugging#/runtime/this-firefox by selecting dist/manifest.json again.",
      "For a permanent install, wait for the Mozilla Add-ons listing, or see the unsigned-install section of the installation guide.",
    ],
  },
  {
    id: "restricted",
    title: "Some tabs cannot be closed or modified",
    symptom:
      "Firefox does not let any extension control its own internal pages, such as about: pages, view-source: pages and add-on pages.",
    steps: [
      "This is a Firefox security boundary, and TabNest deliberately refuses to act on these tabs rather than failing silently.",
      "Close those tabs manually with Ctrl+W in the browser itself.",
      "Tabs for ordinary websites are unaffected.",
    ],
  },
  {
    id: "shortcuts",
    title: "A keyboard shortcut does nothing",
    symptom:
      "Another extension or a Firefox built-in shortcut may already use the same combination.",
    steps: [
      "Open about:addons, choose the gear menu, then “Manage Extension Shortcuts”.",
      "Find TabNest and assign a different combination.",
      "Shortcuts only work while Firefox has focus; a global OS shortcut can take precedence.",
      "Inside the popup, Ctrl+K focuses the search box even if the global shortcut is taken.",
    ],
  },
  {
    id: "previous-session",
    title: "“Restore previous session” does not bring back the exact tabs",
    symptom:
      "Firefox does not give extensions a native previous-session API, so TabNest keeps its own backup of your tabs and restores from that.",
    steps: [
      "The backup is refreshed when Firefox starts and when the extension starts — it reflects that moment, not the instant before a problem.",
      "If you need an exact set of tabs, save a named session before closing them; named sessions are never overwritten automatically.",
      "Recently closed tabs come from Firefox's own list, which Firefox also limits.",
    ],
  },
  {
    id: "bulk-close",
    title: "“Save all & close” left one tab open",
    symptom:
      "By design, TabNest keeps your active tab open so a browser window is never left completely empty.",
    steps: [
      "Everything else was saved to the session before closing — open Saved sessions to restore the full set.",
      "Close the remaining tab yourself if you want an empty window.",
      "If you would rather not be asked each time, the confirmation can be turned off in Settings.",
    ],
  },
  {
    id: "export",
    title: "How do I back up my sessions?",
    symptom: "Sessions live in Firefox's local storage and are removed if you uninstall the extension.",
    steps: [
      "Open TabNest and find the export control in the Saved sessions area.",
      "Your sessions download as a JSON file — keep it somewhere safe.",
      "To restore them, use the import control and select that file; the contents are validated before anything is stored.",
      "Treat the file like browsing history: it contains tab titles and URLs.",
    ],
  },
  {
    id: "duplicates",
    title: "A tab was not detected as a duplicate",
    symptom:
      "Duplicates are matched on the exact URL, and internal Firefox pages are excluded on purpose.",
    steps: [
      "Two URLs that differ — even by a trailing slash or a query string — count as different pages.",
      "Pages such as about: pages are ignored rather than risked.",
      "If you think a genuine duplicate was missed, please report it with the two URLs.",
    ],
  },
  {
    id: "theme",
    title: "TabNest is stuck in the wrong theme",
    symptom: "The theme can be set per extension, independently of Firefox's own theme.",
    steps: [
      "Open the popup and use the theme menu in the header, or open Settings.",
      "Choose “System” to follow your operating system's appearance automatically.",
      "Changing your OS theme updates TabNest live while “System” is selected.",
    ],
  },
  {
    id: "language",
    title: "The interface is in the wrong language",
    symptom: "TabNest follows Firefox's language by default and can be overridden separately.",
    steps: [
      "Open the popup header or Settings and choose English or বাংলা (Bangla).",
      "Choosing “System” makes it follow Firefox's UI language again.",
    ],
  },
];

function topic(item: Topic, index: number): HtmlValue {
  return html`<details class="faq-item" id="${item.id}" ${index === 0 ? raw("open") : null}>
    <summary>${item.title}</summary>
    <div class="faq-answer">
      <p class="small muted"><strong>Why:</strong> ${item.symptom}</p>
      <ol>
        ${raw(item.steps.map((step) => html`<li>${step}</li>`.value).join(""))}
      </ol>
    </div>
  </details>`;
}

export function render(): { meta: PageMeta; body: string } {
  const body = html`${pageHeader({
    eyebrow: "Help",
    title: "Troubleshooting & help",
    lead: "Most TabNest questions have a simple answer. These are the problems people actually run into, with the fix for each.",
  })}

  <section class="section" style="padding-top:0">
    <div class="container doc-layout doc-layout--sidebar">
      <aside class="doc-sidebar" aria-label="Topics">
        <h2>Topics</h2>
        <ul>
          ${raw(
            TOPICS.map(
              (item) => html`<li><a href="${href(`help/#${item.id}`)}">${item.title}</a></li>`.value,
            ).join(""),
          )}
        </ul>
      </aside>

      <div>
        <div class="faq-list">
          ${TOPICS.map((item, index) => topic(item, index))}
        </div>

        <h2 style="margin-top:2.5rem">Getting started from scratch</h2>
        <ol class="steps">
          <li>
            <h3>Install</h3>
            <p>
              Follow the <a href="${href("install/")}">installation guide</a>. Pin the button to the toolbar
              so TabNest is one click away.
            </p>
          </li>
          <li>
            <h3>Learn two shortcuts</h3>
            <p>
              <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>T</kbd> opens TabNest;
              <kbd>Ctrl</kbd>+<kbd>K</kbd> jumps to search once it is open.
            </p>
          </li>
          <li>
            <h3>Save before you close</h3>
            <p>
              Before a big cleanup, save a named session. It costs a second and makes the cleanup
              reversible.
            </p>
          </li>
          <li>
            <h3>Keep a backup</h3>
            <p>
              Export your sessions occasionally. Uninstalling the extension deletes its local
              storage, including saved sessions.
            </p>
          </li>
        </ol>

        <div class="callout callout--warn" style="margin-top:2rem">
          <p style="margin-bottom:0">
            <strong>Still not working?</strong> Email
            <a href="mailto:${SITE.email}">${SITE.email}</a> with your Firefox and TabNest versions,
            what you expected and what happened. The <a href="${href("contact/#bugs")}">bug report guide</a>
            has a copyable template.
          </p>
        </div>
      </div>
    </div>
  </section>

  ${ctaBand({
    title: "Prefer to read the manual?",
    body: "The FAQ covers sessions, duplicates, permissions and privacy in more depth.",
    primaryLabel: "Open the FAQ",
    primaryHref: "/faq/",
    secondaryHref: "/contact/",
    secondaryLabel: "Contact support",
  })}`;

  return { meta, body: renderPage({ meta, body }) };
}
