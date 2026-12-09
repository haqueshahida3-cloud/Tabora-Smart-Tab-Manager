/**
 * Changelog page, rendered from src/content/changelog.ts.
 * Keep that data file in sync with the extension's CHANGELOG.md.
 */

import { html, raw, type HtmlValue } from "../lib/html.js";
import { renderPage, type PageMeta } from "../components/layout.js";
import { icons } from "../components/icons.js";
import { ctaBand, pageHeader } from "../components/sections.js";
import { RELEASES } from "../content/changelog.js";
import { SITE, href } from "../lib/site.js";

const meta: PageMeta = {
  path: "changelog/",
  title: "Changelog",
  description:
    "TabNest release history: what shipped in each version, what changed, and what is coming next.",
  priority: "0.6",
  changefreq: "weekly",
};

function release(entry: (typeof RELEASES)[number], isFirst: boolean): HtmlValue {
  const isUnreleased = entry.status === "unreleased";

  return html`<article class="card" style="padding:clamp(1.4rem,3vw,2rem)" id="v${entry.version}">
    <header
      style="display:flex;flex-wrap:wrap;gap:0.6rem 1rem;align-items:center;margin-bottom:1rem"
    >
      <h2 style="margin:0;font-size:1.45rem">v${entry.version}</h2>
      ${isUnreleased
        ? html`<span class="badge">In development</span>`
        : isFirst
          ? html`<span class="badge badge--ok">Latest release</span>`
          : html`<span class="badge badge--ok">Released</span>`}
      <span class="small muted" style="margin-left:auto">
        ${entry.iso
          ? html`<time datetime="${entry.iso}">${entry.date}</time>`
          : html`<span>${entry.date}</span>`}
      </span>
    </header>

    <p class="lead" style="font-size:1.05rem;margin-bottom:1.2rem">${entry.title}</p>

    ${entry.highlights.length > 0 && !isUnreleased
      ? html`<ul class="badge-row" style="margin-bottom:1.4rem">
          ${raw(
            entry.highlights
              .map(
                (highlight) =>
                  html`<li><span class="badge badge--brand">${highlight}</span></li>`.value,
              )
              .join(""),
          )}
        </ul>`
      : null}

    ${entry.sections.length > 0
      ? html`${raw(
          entry.sections
            .map(
              (section) => html`<h3 style="margin-top:1.4rem">${section.heading}</h3>
                <ul>
                  ${raw(
                    section.items.map((item) => html`<li>${item}</li>`.value).join(""),
                  )}
                </ul>`.value,
            )
            .join(""),
        )}`
      : html`<div class="callout">
          <p style="margin-bottom:0">
            This release is still being planned. Specific features may change before it ships — see
            the <a href="${href("roadmap/")}">roadmap</a> for the current intent.
          </p>
        </div>`}
  </article>`;
}

export function render(): { meta: PageMeta; body: string } {
  const body = html`${pageHeader({
    eyebrow: "Releases",
    title: "Changelog",
    lead: "Every change to TabNest, newest first. The same history is kept in the repository's CHANGELOG.md.",
  })}

  <section class="section" style="padding-top:0">
    <div class="container narrow">
      <div class="callout" style="margin-bottom:1.8rem">
        <p style="margin-bottom:0.4rem">
          <strong>Current version:</strong> ${SITE.version} · released
          <time datetime="${SITE.lastUpdated}">${SITE.lastUpdated}</time>.
        </p>
        <p class="small" style="margin-bottom:0">
          TabNest updates through Firefox the same way any add-on does. Because all data is stored
          locally, updating never moves or re-uploads your sessions.
        </p>
      </div>

      <div class="stack" style="--stack-gap:1.5rem">
        ${RELEASES.map((entry, index) =>
          release(entry, index === 0 && entry.status !== "unreleased"),
        )}
      </div>

      <div class="callout callout--ok" style="margin-top:2rem">
        <p style="margin-bottom:0">
          ${icons.check(15)} <strong>Version numbers:</strong> TabNest follows semantic versioning.
          The patch number changes for fixes, the minor number for new features, and the major number
          if a release ever changes how your stored data works.
        </p>
      </div>
    </div>
  </section>

  ${ctaBand({
    title: "See where it is going",
    body: "The roadmap shows the four phases of TabNest and exactly which features belong to each.",
    primaryLabel: "View the roadmap",
    primaryHref: "/roadmap/",
    secondaryHref: "/install/",
    secondaryLabel: "Install TabNest",
  })}`;

  return { meta, body: renderPage({ meta, body }) };
}
