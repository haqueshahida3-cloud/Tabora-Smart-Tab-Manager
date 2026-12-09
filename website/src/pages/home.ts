import { html, raw, type HtmlValue } from "../lib/html.js";
import { renderPage, type PageMeta } from "../components/layout.js";
import { icons } from "../components/icons.js";
import { ctaBand, featureGrid, sectionHeading } from "../components/sections.js";
import { FAQ } from "../content/faq.js";
import { SITE, asset, href, rewriteContentLinks } from "../lib/site.js";

const meta: PageMeta = {
  path: "",
  title: "TabNest — your Firefox tabs, finally under control",
  description:
    "TabNest is a privacy-first tab manager for Mozilla Firefox. Search every tab, remove duplicates, pin and mute, and fold tabs into named sessions — all stored locally on your device.",
  jsonLd: [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "TabNest",
      applicationCategory: "BrowserApplication",
      operatingSystem: "Mozilla Firefox 109+ (desktop)",
      softwareVersion: SITE.version,
      description: SITE.shortDescription,
      license: "https://opensource.org/licenses/MIT",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
  ],
};

/** Hero visual: the extension's real popup, loaded from source. */
function popupPreview(): HtmlValue {
  return html`<div class="demo-wrap" data-reveal>
    <div class="demo-frame">
      <iframe
        src="${asset("preview/popup.html")}"
        title="Live preview of the TabNest popup interface"
        loading="lazy"
        width="420"
        height="620"
      ></iframe>
    </div>
    <p class="demo-caption">
      This is the real TabNest popup, running live —
      <a href="${href("preview/popup.html")}" target="_blank" rel="noopener">open it full size</a>.
      Use the theme menu inside it to preview dark and light.
    </p>
  </div>`;
}

function hero(): HtmlValue {
  return html`<section class="hero">
    <div class="container hero__grid">
      <div>
        <p class="eyebrow">${icons.shield(14)} Privacy-first · No tracking</p>
        <h1>
          Your Firefox tabs,
          <span class="gradient-text">finally under control</span>
        </h1>
        <p class="lead">
          TabNest gives you one calm place for every open tab. Search them instantly, clear out
          duplicates, and fold a whole afternoon of browsing into a named session you can reopen
          later — without handing your data to anyone.
        </p>

        <div class="btn-row" style="margin-top:1.6rem">
          <a class="btn btn--primary btn--lg" href="${href("install/")}"
            >${icons.download(18)} Get TabNest for Firefox</a
          >
          <a class="btn btn--ghost btn--lg" href="${href("features/")}">See what it does</a>
        </div>

        <ul class="hero__meta">
          <li>${icons.check(15)} Firefox 109+</li>
          <li>${icons.check(15)} Free &amp; open source</li>
          <li>${icons.check(15)} No account needed</li>
          <li>${icons.check(15)} Data stays on your device</li>
        </ul>
      </div>

      ${popupPreview()}
    </div>
  </section>`;
}

function problemSolution(): HtmlValue {
  const problems = [
    ["Forty tabs, no idea what is in them", "One list, searchable by title or URL."],
    ["The same article open five times", "Duplicates found and cleared in one click."],
    ["“I'll read it later” — then you close it", "Save the whole set as a session and restore it."],
    ["Losing everything when a window goes wrong", "A rolling backup of your tabs, restorable on demand."],
  ];

  return html`<section class="section section--soft">
    <div class="container">
      ${sectionHeading({
        eyebrow: "The everyday problem",
        title: "Tabs pile up. Attention doesn't.",
        lead: "TabNest does not try to be a browser. It fixes the small, constant friction of having too many tabs open — and then gets out of your way.",
        center: true,
      })}
      <div class="grid grid--2" style="margin-top:2.2rem">
        ${raw(
          problems
            .map(
              ([problem, solution], index) => html`<div
                class="card"
                data-reveal
                style="--reveal-delay:${index * 60}ms"
              >
                <p class="small muted" style="margin-bottom:0.35rem">${problem}</p>
                <p style="margin:0;font-weight:600">${solution}</p>
              </div>`.value,
            )
            .join(""),
        )}
      </div>
    </div>
  </section>`;
}

function highlights(): HtmlValue {
  return html`<section class="section">
    <div class="container">
      ${sectionHeading({
        eyebrow: "Main features",
        title: "Everything you need, nothing you don't",
        lead: "Ten focused tools that cover the way tabs actually get out of hand. All shipped today.",
        center: true,
      })}
      <div style="margin-top:2.2rem">
        ${featureGrid([
          {
            icon: "search",
            title: "Instant search",
            body: "Filter every open tab by title or URL as you type. Works with Bangla as well as English.",
          },
          {
            icon: "copy",
            title: "Duplicate cleanup",
            body: "TabNest spots tabs pointing at the same URL and closes the extras while keeping one copy.",
          },
          {
            icon: "layers",
            title: "Named sessions",
            body: "Save the current tabs under a name, restore them later, and export them as JSON.",
          },
          {
            icon: "pin",
            title: "Pin, mute, move",
            body: "Keep essentials pinned, silence noisy tabs, and reorder without hunting for the tab strip.",
          },
          {
            icon: "clock",
            title: "Recently closed",
            body: "Reopen a tab you closed by accident from Firefox's own session list.",
          },
          {
            icon: "shield",
            title: "Safe bulk close",
            body: "Save all & close writes your session before closing anything — no half-finished state.",
          },
          {
            icon: "palette",
            title: "Dark & light themes",
            body: "Follow your system, or pick a theme per extension. Updates instantly when your OS changes.",
          },
          {
            icon: "globe",
            title: "English & Bangla",
            body: "Follows Firefox's language automatically, with a manual override if you prefer.",
          },
          {
            icon: "keyboard",
            title: "Keyboard-first",
            body: "Global shortcuts plus arrow-key navigation inside the popup for people who never touch a mouse.",
          },
        ])}
      </div>
      <div class="center" style="margin-top:2rem">
        <a class="btn btn--ghost" href="${href("features/")}"
          >Full feature breakdown ${icons.arrowRight(15)}</a
        >
      </div>
    </div>
  </section>`;
}

function privacy(): HtmlValue {
  return html`<section class="section section--soft" id="privacy">
    <div class="container">
      <div class="grid grid--2" style="align-items:center;gap:clamp(2rem,5vw,4rem)">
        <div>
          <p class="eyebrow">${icons.lock(14)} Privacy by architecture</p>
          <h2>It can't phone home. It has nowhere to call.</h2>
          <p class="lead">
            TabNest is not “privacy-friendly”. It is built so that your browsing cannot leave your
            machine, because the extension contains no networking code at all.
          </p>
          <ul class="stack" style="padding-left:1.1rem">
            <li><strong>No analytics, no telemetry, no ads.</strong> Nothing measures you.</li>
            <li>
              <strong>No servers.</strong> The extension makes zero network requests — verify it in
              the source.
            </li>
            <li>
              <strong>Three permissions, no website access.</strong> <code>tabs</code>,
              <code>sessions</code> and <code>storage</code> — no content scripts.
            </li>
            <li>
              <strong>Local storage only.</strong> Sessions and settings live in Firefox's own
              extension storage.
            </li>
          </ul>
          <div class="btn-row" style="margin-top:1.5rem">
            <a class="btn btn--ghost" href="${href("privacy/")}">Read the privacy policy</a>
            <a class="btn btn--ghost" href="${href("about/#verify")}"
              >How to verify this yourself ${icons.arrowUpRight(15)}</a
            >
          </div>
        </div>
        <div class="card" data-reveal>
          <h3>What TabNest asks for</h3>
          <div class="table-wrap" style="margin-top:0.8rem">
            <table>
              <caption class="visually-hidden">Permissions TabNest requests and why</caption>
              <thead>
                <tr>
                  <th scope="col">Permission</th>
                  <th scope="col">Used for</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><code>tabs</code></td>
                  <td>List, search and manage your open tabs</td>
                </tr>
                <tr>
                  <td><code>sessions</code></td>
                  <td>Read and restore recently closed tabs</td>
                </tr>
                <tr>
                  <td><code>storage</code></td>
                  <td>Keep sessions and settings on this device</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="small muted" style="margin-top:0.9rem;margin-bottom:0">
            No website access. No history, bookmarks, passwords or page content.
          </p>
        </div>
      </div>
    </div>
  </section>`;
}

function stats(): HtmlValue {
  const items: Array<[string, string]> = [
    ["3", "Permissions requested"],
    ["0", "Network requests"],
    ["0", "Trackers or analytics"],
    ["2", "Interface languages"],
  ];

  return html`<section class="section">
    <div class="container">
      <ul class="stats">
        ${raw(
          items
            .map(
              ([value, label]) => html`<li class="stat">
                <span class="stat__value">${value}</span>
                <span class="stat__label">${label}</span>
              </li>`.value,
            )
            .join(""),
        )}
      </ul>
    </div>
  </section>`;
}

function faqPreview(): HtmlValue {
  const preview = FAQ.filter((entry) =>
    ["data-collected", "save-all-close", "which-browsers", "is-it-free"].includes(entry.id),
  );

  return html`<section class="section section--soft">
    <div class="container">
      ${sectionHeading({
        eyebrow: "Questions",
        title: "A few things people ask",
        center: true,
      })}
      <div class="faq-list" style="margin-top:1.8rem;max-width:78ch;margin-inline:auto">
        ${raw(
          preview
            .map(
              (entry) => html`<details class="faq-item">
                <summary>${entry.question}</summary>
                <div class="faq-answer">
                  <p>${raw(rewriteContentLinks(entry.answer))}</p>
                </div>
              </details>`.value,
            )
            .join(""),
        )}
      </div>
      <div class="center" style="margin-top:1.8rem">
        <a class="btn btn--ghost" href="${href("faq/")}"
          >All questions &amp; searchable FAQ ${icons.arrowRight(15)}</a
        >
      </div>
    </div>
  </section>`;
}

export function render(): { meta: PageMeta; body: string } {
  const body = html`${hero()} ${problemSolution()} ${highlights()} ${privacy()} ${stats()}
    ${faqPreview()}
    ${ctaBand({
      title: "Give your tabs somewhere to live",
      body: "Install TabNest in under a minute. No account, no setup wizard, no data leaving your device.",
      secondaryHref: "/install/",
      secondaryLabel: "Installation guide",
    })}`;

  return { meta, body: renderPage({ meta, body }) };
}
