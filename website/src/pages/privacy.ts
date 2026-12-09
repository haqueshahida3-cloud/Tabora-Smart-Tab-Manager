/**
 * Privacy Policy.
 *
 * Every statement here is grounded in an audit of the extension source
 * (manifest.json permissions; src/core/storage.ts storage keys;
 * absence of any fetch/XHR/WebSocket/beacon calls; no host permissions;
 * no content scripts). If the extension changes, this page must change
 * with it — see website/tests/content.test.ts, which asserts these claims
 * still match the extension's manifest.
 */

import { html, raw } from "../lib/html.js";
import { renderPage, type PageMeta } from "../components/layout.js";
import { pageHeader } from "../components/sections.js";
import { SITE, href } from "../lib/site.js";

const meta: PageMeta = {
  path: "privacy/",
  title: "Privacy policy",
  description:
    "How TabNest handles your data: nothing leaves your device. No analytics, no telemetry, no servers, no website access — only local Firefox storage.",
  priority: "0.5",
  changefreq: "yearly",
};

const SECTIONS = [
  ["summary", "In short"],
  ["scope", "What this policy covers"],
  ["data-we-handle", "Data TabNest handles"],
  ["permissions", "Permissions and why they exist"],
  ["storage", "Where your data is stored"],
  ["network", "What leaves your device"],
  ["export", "Exporting and importing"],
  ["website", "This website"],
  ["retention", "Retention and deletion"],
  ["children", "Children"],
  ["changes", "Changes to this policy"],
  ["contact", "Contact"],
];

function sidebar(): ReturnType<typeof html> {
  return html`<aside class="doc-sidebar" aria-label="On this page">
    <p class="doc-sidebar__title">On this page</p>
    <ul>
      ${raw(
        SECTIONS.map(
          ([id, label]) => html`<li><a href="${href(`privacy/#${id}`)}">${label}</a></li>`.value,
        ).join(""),
      )}
    </ul>
  </aside>`;
}

export function render(): { meta: PageMeta; body: string } {
  const content = html`<section class="section" style="padding-bottom:0">
    <div class="container doc-layout doc-layout--sidebar">
      ${sidebar()}
      <div class="prose">
        ${pageHeader({
          eyebrow: "Legal",
          title: "Privacy policy",
          lead: "TabNest is built so that your browsing data cannot leave your computer. This page explains exactly what the extension does with your data — and what it deliberately does not do.",
          updated: SITE.lastUpdated,
        })}

        <p class="callout" id="summary">
          <strong>In short:</strong> TabNest collects nothing. There are no accounts, no analytics,
          no telemetry, no advertising and no servers. Your tabs, sessions and settings are stored
          only in Firefox's local extension storage on your own device, and the extension contains
          no code that sends data anywhere. The one time data can leave your device is when
          <em>you</em> choose to export sessions to a file, and even then the file stays where you
          put it.
        </p>

        <h2 id="scope">1. What this policy covers</h2>
        <p>
          This policy covers the <strong>TabNest browser extension for Mozilla Firefox</strong>
          (version ${SITE.version}) and this website. It does not cover Mozilla Firefox itself, the
          Mozilla Add-ons website, or any other website you visit while using the extension — those
          services have their own privacy policies.
        </p>
        <p>
          TabNest is open source. Everything described here can be verified by reading the code at
          <a href="${SITE.github}" rel="noopener">${SITE.github.replace("https://", "")}</a>.
        </p>

        <h2 id="data-we-handle">2. Data TabNest handles</h2>
        <p>
          TabNest works with a small amount of information so it can show you your tabs. It reads
          this information from Firefox when the popup is open, and stores only what is listed in
          section 4.
        </p>
        <div class="table-wrap">
          <table>
            <caption class="visually-hidden">
              Data TabNest reads and what it is used for
            </caption>
            <thead>
              <tr>
                <th scope="col">Data</th>
                <th scope="col">Why it is read</th>
                <th scope="col">Where it goes</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Open tabs: title, URL, favicon, and active / pinned / muted state</td>
                <td>To list your tabs, search them, and detect duplicates</td>
                <td>Displayed in the popup. Stored only if you save a session.</td>
              </tr>
              <tr>
                <td>Recently closed tabs, via Firefox's <code>sessions</code> API</td>
                <td>To let you reopen a tab you closed</td>
                <td>Shown in the popup. Not stored by TabNest.</td>
              </tr>
              <tr>
                <td>Your settings: theme, language, badge visibility, confirmation preference</td>
                <td>To remember how you like the extension</td>
                <td>Firefox local extension storage.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p><strong>TabNest does not read</strong>, request access to, or store:</p>
        <ul>
          <li>the content of any web page (it has no content scripts and no website access),</li>
          <li>your browsing history, bookmarks, downloads or cookies,</li>
          <li>passwords, form data, payment details or any other credentials,</li>
          <li>your identity, location, device identifiers or IP address.</li>
        </ul>

        <h2 id="permissions">3. Permissions and why they exist</h2>
        <p>
          Firefox shows you the permissions an extension requests. TabNest requests three, and no
          others:
        </p>
        <div class="table-wrap">
          <table>
            <caption class="visually-hidden">Permissions requested by TabNest</caption>
            <thead>
              <tr>
                <th scope="col">Permission</th>
                <th scope="col">What it allows</th>
                <th scope="col">What TabNest uses it for</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>tabs</code></td>
                <td>Reading tab titles and URLs, and managing tabs</td>
                <td>Showing, searching, pinning, muting, moving, duplicating and closing your tabs</td>
              </tr>
              <tr>
                <td><code>sessions</code></td>
                <td>Access to Firefox's list of recently closed tabs</td>
                <td>Listing recently closed tabs and reopening the one you select</td>
              </tr>
              <tr>
                <td><code>storage</code></td>
                <td>Reading and writing the extension's own local storage</td>
                <td>Keeping your saved sessions and settings on your device</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="callout callout--ok">
          TabNest requests <strong>no host permissions</strong> and installs
          <strong>no content scripts</strong>. That means it cannot read or modify the content of
          any website you visit — its access is limited to Firefox's tab and session metadata.
        </p>

        <h2 id="storage">4. Where your data is stored</h2>
        <p>
          All persistent data is written to Firefox's <code>storage.local</code> area, which is
          private to the extension and lives in your Firefox profile folder on your own computer.
          Three items are stored:
        </p>
        <ul>
          <li>
            <strong>Settings</strong> — your theme, language, whether the tab-count badge is shown,
            and whether bulk close asks for confirmation.
          </li>
          <li>
            <strong>Saved sessions</strong> — for each session you save: a name, timestamps, and the
            title, URL, favicon address, pinned and muted state of each tab in it.
          </li>
          <li>
            <strong>One previous-session backup</strong> — an automatic snapshot of your open tabs,
            refreshed when Firefox starts or the extension starts, so you can restore your tabs if
            something goes wrong. It is overwritten rather than accumulating.
          </li>
        </ul>
        <p>
          This data is <strong>not synchronised</strong>. TabNest does not use Firefox Sync or any
          cloud storage, so your sessions stay on the device where you created them.
        </p>

        <h2 id="network">5. What leaves your device</h2>
        <p>
          <strong>Nothing leaves your device.</strong> The extension contains no networking code: no
          <code>fetch</code>, no <code>XMLHttpRequest</code>, no WebSocket, no beacon, no remote
          scripts and no dynamically loaded code. There is no TabNest server to send anything to,
          and no third-party service is embedded.
        </p>
        <p>
          Specifically, TabNest has <strong>no analytics or telemetry</strong>,
          <strong>no crash reporting</strong>, <strong>no advertising or tracking pixels</strong>,
          no A/B testing, no fingerprinting and no account system.
        </p>
        <p class="callout callout--warn">
          <strong>One caveat, stated plainly:</strong> like any extension, TabNest is distributed by
          Mozilla. When Firefox checks for updates, that is a request between Firefox and Mozilla —
          not something TabNest does, and not something it can observe. Mozilla's handling of that
          traffic is covered by Mozilla's own privacy policy.
        </p>

        <h2 id="export">6. Exporting and importing sessions</h2>
        <p>
          TabNest lets you export your saved sessions as a JSON file and import them again. Exporting
          uses your browser's normal file download: the file is written wherever you choose to save
          it, and it is not uploaded anywhere. The file contains your session names, tab titles and
          URLs — treat it with the same care as your browsing history.
        </p>
        <p>
          Importing reads a file you select, validates it, and only then adds the sessions to local
          storage. Invalid or unexpected data is rejected rather than stored.
        </p>

        <h2 id="website">7. This website</h2>
        <p>
          This website is a static site. It has <strong>no analytics, no advertising, no tracking
          pixels, no third-party scripts and no cookies</strong>. Fonts and all other assets are
          served from this site itself, so visiting these pages does not contact any third party.
        </p>
        <ul>
          <li>
            <strong>Theme preference.</strong> If you switch between light and dark, the choice is
            saved in your browser's <code>localStorage</code> under the key
            <code>tabnest-theme</code>. It never leaves your browser and you can clear it at any
            time by clearing site data.
          </li>
          <li>
            <strong>Contact form.</strong> The contact form has no server behind it. When you submit
            it, your own email application opens with the message pre-filled; nothing is transmitted
            until you press send there, and it then goes directly to the support address.
          </li>
          <li>
            <strong>Hosting.</strong> Like any website, the server that hosts these pages receives
            standard request information (such as your IP address) in order to deliver them. This
            site's host processes that data under its own policy; it is not used by TabNest for
            analytics or profiling, and no such data is stored by this site.
          </li>
        </ul>

        <h2 id="retention">8. Retention and deletion</h2>
        <p>Your data stays until you remove it. You are in control:</p>
        <ul>
          <li>Delete individual saved sessions from the popup.</li>
          <li>
            Uninstall TabNest from <code>about:addons</code> — Firefox removes the extension's local
            storage when the extension is removed.
          </li>
          <li>
            Or clear the extension's stored data from Firefox's settings without uninstalling it.
          </li>
          <li>To clear the website's theme preference, clear site data for this domain.</li>
        </ul>
        <p>
          Because nothing is transmitted, there is no server-side copy of your data to request
          deletion of.
        </p>

        <h2 id="children">9. Children</h2>
        <p>
          TabNest is a general-purpose utility and is not directed at children. It collects no
          personal data from anyone, including children.
        </p>

        <h2 id="changes">10. Changes to this policy</h2>
        <p>
          If a future version of TabNest changes how it handles data — for example by adding an
          optional sync feature — this policy will be updated before that version is released, the
          change will be noted in the <a href="${href("changelog/")}">changelog</a>, and the extension's
          permission prompts will change accordingly.
        </p>
        <p>
          <strong>Last updated:</strong> <time datetime="${SITE.lastUpdated}">${SITE.lastUpdated}</time
          >.
        </p>

        <h2 id="contact">11. Contact</h2>
        <p>
          Questions about this policy or about data handling:
          <a href="mailto:${SITE.email}">${SITE.email}</a>. You can also open an issue on
          <a href="${SITE.githubIssues}" rel="noopener">GitHub</a> or use the
          <a href="${href("contact/")}">contact page</a>.
        </p>
      </div>
    </div>
  </section>`;

  const body = html`${content}`;
  return { meta, body: renderPage({ meta, body }) };
}
