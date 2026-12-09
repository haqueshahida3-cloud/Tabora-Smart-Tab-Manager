/**
 * About page. Describes the project honestly: an independent, open-source
 * Firefox extension, not a company. Includes a "verify it yourself"
 * section because the privacy claims are the product's main promise.
 */

import { html, raw, type HtmlValue } from "../lib/html.js";
import { renderPage, type PageMeta } from "../components/layout.js";
import { icons } from "../components/icons.js";
import { ctaBand, pageHeader, sectionHeading } from "../components/sections.js";
import { SITE, href } from "../lib/site.js";

const meta: PageMeta = {
  path: "about/",
  title: "About TabNest",
  description:
    "Why TabNest exists, how it is built for Firefox, what it deliberately does not do, and how to verify its privacy claims in the source code.",
  priority: "0.6",
  changefreq: "monthly",
};

const PRINCIPLES: Array<{ icon: keyof typeof icons; title: string; body: string }> = [
  {
    icon: "shield",
    title: "Privacy is structural",
    body: "TabNest does not promise to respect your privacy and then ask you to trust it. The extension contains no networking code, so there is nothing to trust. You can verify that in a couple of minutes.",
  },
  {
    icon: "tab",
    title: "Firefox first, only",
    body: "TabNest is built against Firefox's WebExtensions API and its actual behaviour, including where Firefox imposes limits. No Chrome compatibility layer, no lowest-common-denominator features.",
  },
  {
    icon: "lock",
    title: "Safe by default",
    body: "Destructive actions — closing many tabs, closing duplicates — save or confirm first. Restricted pages are refused rather than half-handled. Imported data is validated before it is stored.",
  },
  {
    icon: "sparkles",
    title: "No dark patterns",
    body: "There is no account, no upsell, no “pro” tier, no newsletter modal and no analytics. Every button on this site and in the extension does something real.",
  },
];

function principles(): HtmlValue {
  return html`<div class="grid grid--2">
    ${raw(
      PRINCIPLES.map(
        (item, index) => html`<article
          class="card card--hover"
          data-reveal
          style="--reveal-delay:${index * 60}ms"
        >
          <div class="card__icon" aria-hidden="true">${icons[item.icon](22)}</div>
          <h3>${item.title}</h3>
          <p style="margin-bottom:0">${item.body}</p>
        </article>`.value,
      ).join(""),
    )}
  </div>`;
}

export function render(): { meta: PageMeta; body: string } {
  const body = html`${pageHeader({
    eyebrow: "About",
    title: "A small tool for a specific problem",
    lead: "TabNest is an independent, open-source Firefox extension. It exists because managing forty open tabs should not require trusting a company with your browsing history.",
  })}

  <section class="section" style="padding-top:0">
    <div class="container narrow prose">
      <h2>Why it exists</h2>
      <p>
        A browser tab is a promise to come back to something. Open enough of them and the tab strip
        stops being a tool and becomes a pile: you cannot find the one that matters, you keep
        reopening pages you already have, and closing a window to tidy up risks losing work you meant
        to keep.
      </p>
      <p>
        Most tab managers solve this by moving your tabs into a cloud service. That is a real
        trade-off, and for many people it is the wrong one — your tabs are a detailed record of what
        you are working on, what you are worried about and what you are planning. TabNest takes the
        opposite approach: everything stays on your computer, and the extension has no way to send it
        anywhere.
      </p>

      <h2>What it is not</h2>
      <ul>
        <li>
          <strong>Not a browser.</strong> TabNest does not replace Firefox's tab strip; it gives you
          a better view of what is already there.
        </li>
        <li>
          <strong>Not a sync service.</strong> There is no account, no cloud and no cross-device
          syncing. Sessions live on the device that created them.
        </li>
        <li>
          <strong>Not a company.</strong> TabNest is an open-source project maintained by its
          contributors. There is no registration, no business address, no sales team and nothing for
          sale.
        </li>
        <li>
          <strong>Not finished.</strong> The roadmap is public: core tab management ships today,
          with groups, bookmarks, suspension and a dashboard planned in clearly marked later phases.
        </li>
      </ul>

      <h2>How it is built</h2>
      <p>
        The extension is written in TypeScript with strict type checking and a modular structure:
        every browser API call goes through one audited module, and every write to storage goes
        through another. That is not architecture for its own sake — it means the privacy and
        data-safety claims can be checked by reading a small number of files instead of the whole
        codebase.
      </p>
      <div class="grid grid--2" style="margin:1.5rem 0">
        ${raw(
          [
            ["Manifest V3", "Firefox's supported manifest, targeting Firefox 109 and newer."],
            ["Strict TypeScript", "No implicit any, no unchecked nulls, no shortcuts."],
            ["Centralised APIs", "All browser access and storage in two audited modules."],
            ["Automated tests", "Unit, integration and UI tests run before every release."],
          ]
            .map(
              ([title, text]) => html`<div class="card">
                <h3 style="margin-bottom:0.3rem">${title}</h3>
                <p class="small muted" style="margin-bottom:0">${text}</p>
              </div>`.value,
            )
            .join(""),
        )}
      </div>
    </div>
  </section>

  <section class="section section--soft">
    <div class="container">
      ${sectionHeading({
        eyebrow: "Principles",
        title: "What TabNest holds itself to",
        center: true,
      })}
      <div style="margin-top:2rem">${principles()}</div>
    </div>
  </section>

  <section class="section" id="verify">
    <div class="container narrow">
      ${sectionHeading({
        eyebrow: "Verify it yourself",
        title: "Don't take our word for the privacy claims",
        lead: "Every claim on this website can be checked against the source. These commands give you the answer in under a minute.",
      })}

      <h3 style="margin-top:1.8rem">1. Check that there is no networking code</h3>
      <p class="small muted">
        Run this in the repository root. An empty result means the extension never makes a request.
      </p>
      <div class="copybox">
        <span>grep -rnE "fetch\\(|XMLHttpRequest|WebSocket|sendBeacon" src/</span>
        <button
          type="button"
          class="btn btn--ghost btn--sm"
          data-copy='grep -rnE "fetch\(|XMLHttpRequest|WebSocket|sendBeacon" src/'
          data-copy-label="Copy"
          >Copy</button
        >
      </div>

      <h3 style="margin-top:1.8rem">2. Check the permissions</h3>
      <p class="small muted">
        This prints the permissions the extension requests. There should be exactly three, and no
        host permissions.
      </p>
      <div class="copybox">
        <span>node -e "console.log(require('./manifest.json').permissions)"</span>
        <button
          type="button"
          class="btn btn--ghost btn--sm"
          data-copy='node -e "console.log(require(&#39;./manifest.json&#39;).permissions)"'
          data-copy-label="Copy"
          >Copy</button
        >
      </div>

      <h3 style="margin-top:1.8rem">3. Check what is stored</h3>
      <p class="small muted">
        Every storage key is declared in one file, alongside the validation that guards it.
      </p>
      <div class="copybox">
        <span>grep -rn "tabnest:" src/core/storage.ts</span>
        <button
          type="button"
          class="btn btn--ghost btn--sm"
          data-copy='grep -rn "tabnest:" src/core/storage.ts'
          data-copy-label="Copy"
          >Copy</button
      </div>

      <div class="callout callout--ok" style="margin-top:1.8rem">
        <p style="margin-bottom:0">
          The full source is at
          <a href="${SITE.github}" rel="noopener">${SITE.github.replace("https://", "")}</a>, under
          the MIT licence. If you find a discrepancy between what this site claims and what the code
          does, please <a href="${href("contact/")}">tell us</a> — the claim is the thing we would change.
        </p>
      </div>

      <h2 style="margin-top:2.5rem">Credits and independence</h2>
      <p>
        TabNest is built with TypeScript, esbuild and Vitest, and follows Mozilla's add-on policies
        for Firefox extensions. It is an independent project and is not affiliated with, endorsed by
        or sponsored by Mozilla. Firefox and the Firefox logo are trademarks of the Mozilla
        Foundation.
      </p>
      <p class="small muted">
        Questions, corrections or contributions:
        <a href="mailto:${SITE.email}">${SITE.email}</a> ·
        <a href="${SITE.github}" rel="noopener">GitHub</a>
      </p>
    </div>
  </section>

  ${ctaBand({
    title: "Try it on your own tabs",
    body: "TabNest is free, open source and takes about a minute to install.",
    secondaryHref: "/features/",
    secondaryLabel: "See the features",
  })}`;

  return { meta, body: renderPage({ meta, body }) };
}
