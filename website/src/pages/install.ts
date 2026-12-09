/**
 * Installation guide.
 *
 * There is no published AMO listing yet — the page says so honestly and
 * documents the two real routes (verified build + temporary add-on, and
 * permanent install for unsigned builds). "Screenshot" slots are real
 * UI-replica diagrams rendered in HTML/CSS, not fabricated images.
 */

import { html, raw, type HtmlValue } from "../lib/html.js";
import { renderPage, type PageMeta } from "../components/layout.js";
import { icons } from "../components/icons.js";
import { ctaBand, pageHeader, sectionHeading } from "../components/sections.js";
import { SITE, href } from "../lib/site.js";

const meta: PageMeta = {
  path: "install/",
  title: "Installation guide",
  description:
    "How to install TabNest in Mozilla Firefox: from Mozilla Add-ons when available, or by loading a verified build as a temporary add-on from source.",
  priority: "0.9",
  changefreq: "monthly",
};

/** A small, accurate replica of the Firefox address bar, used as a UI diagram. */
function addressBar(value: string, label: string): HtmlValue {
  return html`<figure class="ui-shot">
    <div class="ui-shot__chrome">
      <span class="ui-shot__dot"></span>
      <div class="ui-shot__url">${value}</div>
    </div>
    <figcaption>${label}</figcaption>
  </figure>`;
}

/** Replica of Firefox's about:debugging action, as a diagram. */
function debuggingShot(): HtmlValue {
  return html`<figure class="ui-shot ui-shot--panel">
    <div class="ui-shot__bar">This Firefox</div>
    <div class="ui-shot__row">
      <div>
        <strong>Temporary Extensions</strong>
        <p>Extensions loaded temporarily stay until you restart Firefox.</p>
      </div>
      <span class="ui-shot__button">Load Temporary Add-on…</span>
    </div>
    <figcaption
      >The button you are looking for is in <em>Temporary Extensions</em> on
      <code>about:debugging#/runtime/this-firefox</code>.</figcaption
    >
  </figure>`;
}

/** Replica of the extensions (puzzle) menu pin action. */
function pinShot(): HtmlValue {
  return html`<figure class="ui-shot ui-shot--panel">
    <div class="ui-shot__bar">Extensions</div>
    <div class="ui-shot__row">
      <div style="display:flex;align-items:center;gap:0.6rem">
        <span class="ui-shot__icon">${icons.logo(16)}</span>
        <strong>TabNest</strong>
      </div>
      <span class="ui-shot__button">⚙ Pin to Toolbar</span>
    </div>
    <figcaption
      >Click the puzzle-piece icon in the toolbar, then the gear next to TabNest, then
      <em>Pin to Toolbar</em>.</figcaption
    >
  </figure>`;
}

export function render(): { meta: PageMeta; body: string } {
  const body = html`${pageHeader({
    eyebrow: "Get started",
    title: "Install TabNest in Firefox",
    lead: "TabNest runs only in Mozilla Firefox 109 or newer on desktop. Installation takes about a minute and needs no account, no sign-in and no configuration.",
  })}

  <section class="section" style="padding-top:0">
    <div class="container narrow">
      <div class="callout callout--warn">
        <p style="margin-bottom:0.5rem">
          <strong>Publication status, stated plainly:</strong> TabNest has not yet been published on
          Mozilla Add-ons (AMO). The extension is complete and packaged, but it awaits Mozilla's
          review. Until the listing is live, install it from a verified build using the steps below —
          we will not put a “download” button here that leads nowhere.
        </p>
        <p class="small" style="margin-bottom:0">
          When the listing is live, the official address will be
          <code>addons.mozilla.org/firefox/addon/tabnest</code> and this page will link to it.
        </p>
      </div>

      <h2 style="margin-top:2.5rem">Option A — Load a verified build (temporary)</h2>
      <p>
        This is the fastest way to try TabNest today. The extension is loaded from the source
        repository, so you can read exactly what you are running. Firefox removes temporary add-ons
        when it restarts, which makes this ideal for trying it out.
      </p>

      <ol class="steps" style="margin-top:1.5rem">
        <li>
          <h3>Get the source</h3>
          <p>
            Clone or download the repository from
            <a href="${SITE.github}" rel="noopener">GitHub</a>. The extension lives at the repository
            root.
          </p>
          <div class="copybox" style="margin-top:0.6rem">
            <span>git clone https://github.com/haqueshahida3-cloud/Tabora-Smart-Tab-Manager.git</span>
            <button
              type="button"
              class="btn btn--ghost btn--sm"
              data-copy="git clone https://github.com/haqueshahida3-cloud/Tabora-Smart-Tab-Manager.git"
              data-copy-label="Copy"
              >Copy</button
            >
          </div>
        </li>
        <li>
          <h3>Build it</h3>
          <p>
            Install the dependencies and build the extension. This produces a
            <code>dist/</code> folder containing the ready-to-load extension.
          </p>
          <div class="copybox" style="margin-top:0.6rem">
            <span>npm install &amp;&amp; npm run build</span>
            <button
              type="button"
              class="btn btn--ghost btn--sm"
              data-copy="npm install && npm run build"
              data-copy-label="Copy"
              >Copy</button
            >
          </div>
        </li>
        <li>
          <h3>Open Firefox's debugging page</h3>
          <p>
            Type the address below into Firefox's address bar and press Enter. This is a built-in
            Firefox page for loading development extensions.
          </p>
          ${addressBar("about:debugging#/runtime/this-firefox", "Paste this into the address bar.")}
        </li>
        <li>
          <h3>Choose “Load Temporary Add-on…”</h3>
          <p>
            In the <em>Temporary Extensions</em> section, press the button. A file picker opens.
          </p>
          ${debuggingShot()}
        </li>
        <li>
          <h3>Select <code>dist/manifest.json</code></h3>
          <p>
            Navigate into the <code>dist</code> folder inside the repository and choose
            <code>manifest.json</code>. TabNest loads immediately.
          </p>
        </li>
        <li>
          <h3>Open TabNest</h3>
          <p>
            Press <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>T</kbd>, or click the TabNest icon in the
            toolbar. If you do not see the icon, pin it (below).
          </p>
        </li>
      </ol>

      <h2 style="margin-top:3rem">Option B — Install permanently (unsigned build)</h2>
      <p>
        Temporary add-ons vanish on restart. If you want TabNest to stay installed before it is on
        AMO, you need a Firefox build that allows unsigned extensions — either
        <strong>Firefox Developer Edition</strong>, <strong>Firefox Nightly</strong>, or Firefox
        Stable with <code>xpinstall.signatures.required</code> set to <code>false</code> in
        <code>about:config</code>.
      </p>
      <div class="callout">
        <p style="margin-bottom:0">
          <strong>Be aware:</strong> turning off signature requirements lowers a protection Firefox
          provides against installing modified extensions. Only do this if you understand the
          trade-off, and only install builds you built yourself or downloaded from this project's
          repository. The recommended route remains installing from Mozilla Add-ons once the listing
          is live.
        </p>
      </div>

      <h2 style="margin-top:2.5rem" id="pin">Pin TabNest to the toolbar</h2>
      <p>
        New extensions are kept in Firefox's extensions menu rather than shown on the toolbar. To
        keep TabNest one click away:
      </p>
      ${pinShot()}
      <p class="small muted">
        Prefer the keyboard? <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>T</kbd> opens the popup whether or
        not the button is pinned.
      </p>

      <h2 style="margin-top:2.5rem" id="permissions">What Firefox will ask for</h2>
      <p>
        Firefox shows the permissions TabNest requests before it installs. There are three, and none
        of them grant access to websites:
      </p>
      <div class="table-wrap" style="margin-top:1rem">
        <table>
          <caption class="visually-hidden">Permissions TabNest requests</caption>
          <thead>
            <tr>
              <th scope="col">Permission</th>
              <th scope="col">Used for</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Access browser tabs</td>
              <td>List, search, pin, mute, move, duplicate and close your tabs</td>
            </tr>
            <tr>
              <td>Access recently closed tabs</td>
              <td>Show recently closed tabs and reopen the one you pick</td>
            </tr>
            <tr>
              <td>Store unlimited amounts of client-side data</td>
              <td>Keep your sessions and settings in local storage</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="small muted" style="margin-top:0.8rem">
        Full detail is in the <a href="${href("privacy/")}">privacy policy</a>.
      </p>

      <h2 style="margin-top:2.5rem" id="uninstall">Updating and uninstalling</h2>
      <ul>
        <li>
          <strong>Temporary install:</strong> reload the add-on from
          <code>about:debugging</code> after rebuilding, or restart Firefox to remove it.
        </li>
        <li>
          <strong>Permanent install:</strong> manage it from <code>about:addons</code> →
          Extensions.
        </li>
        <li>
          <strong>Uninstalling removes your data.</strong> Saved sessions and settings are deleted
          when the extension is removed. Export anything you want to keep first — see
          <a href="${href("help/#export")}">exporting sessions</a>.
        </li>
      </ul>
    </div>
  </section>

  <section class="section section--soft">
    <div class="container">
      ${sectionHeading({
        eyebrow: "After installing",
        title: "Three things worth doing first",
        center: true,
      })}
      <div class="grid grid--3" style="margin-top:2rem">
        ${raw(
          [
            [
              "Pin the button",
              "Keep TabNest one click away in the toolbar, or rely on Alt+Shift+T.",
            ],
            [
              "Save a session",
              "Name your current tabs before you close them — the habit that saves the most time.",
            ],
            [
              "Pick a theme and language",
              "Dark, light or system, and English or Bangla, from the popup header or settings.",
            ],
          ]
            .map(
              ([title, text], index) => html`<article
                class="card"
                data-reveal
                style="--reveal-delay:${index * 60}ms"
              >
                <span class="feature-num">${index + 1}</span>
                <h3>${title}</h3>
                <p class="small muted" style="margin-bottom:0">${text}</p>
              </article>`.value,
            )
            .join(""),
        )}
      </div>
    </div>
  </section>

  ${ctaBand({
    title: "Something not working?",
    body: "The troubleshooting guide covers the most common installation and behaviour questions, and the FAQ is searchable.",
    primaryLabel: "Troubleshooting guide",
    primaryHref: "/help/",
    secondaryHref: "/faq/",
    secondaryLabel: "Search the FAQ",
  })}`;

  return { meta, body: renderPage({ meta, body }) };
}
