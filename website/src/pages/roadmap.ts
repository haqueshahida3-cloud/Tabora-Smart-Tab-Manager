/**
 * Roadmap page, rendered from src/content/roadmap.ts.
 * Statuses are honest: only phase 1 is shipped.
 */

import { html, raw, type HtmlValue } from "../lib/html.js";
import { renderPage, type PageMeta } from "../components/layout.js";
import { icons } from "../components/icons.js";
import { ctaBand, pageHeader, sectionHeading } from "../components/sections.js";
import { PHASES, STATUS_LABEL, type Phase } from "../content/roadmap.js";
import { href } from "../lib/site.js";

const meta: PageMeta = {
  path: "roadmap/",
  title: "Roadmap",
  description:
    "The TabNest roadmap: core tab management shipped in phase 1, with groups and bookmarks, tab suspension and a dashboard planned for later phases.",
  priority: "0.6",
  changefreq: "monthly",
};

function badge(status: Phase["status"]): HtmlValue {
  const label = STATUS_LABEL[status];
  if (status === "shipped") return html`<span class="badge badge--ok">${label}</span>`;
  if (status === "planned") return html`<span class="badge">${label}</span>`;
  return html`<span class="badge badge--brand">${label}</span>`;
}

function phase(item: Phase, isLast: boolean): HtmlValue {
  return html`<li class="roadmap-item" id="${item.id}">
    <div class="roadmap-marker" aria-hidden="true">
      ${item.status === "shipped" ? icons.check(14) : item.number}
    </div>
    <article class="card" data-reveal>
      <header
        style="display:flex;flex-wrap:wrap;gap:0.5rem 1rem;align-items:center;margin-bottom:0.6rem"
      >
        <span class="small muted" style="font-weight:650;letter-spacing:0.06em"
          >PHASE ${item.number}</span
        >
        ${badge(item.status)}
      </header>
      <h2 style="font-size:1.35rem">${item.title}</h2>
      <p class="muted">${item.summary}</p>
      <ul class="roadmap-list">
        ${raw(
          item.items
            .map(
              (entry) => html`<li class="${entry.done ? "is-done" : ""}">
                <span class="roadmap-check" aria-hidden="true"
                  >${entry.done ? icons.check(12) : ""}</span
                >
                <span>${entry.label}</span>
                ${entry.done ? html`<span class="visually-hidden">— shipped</span>` : null}
              </li>`.value,
            )
            .join(""),
        )}
      </ul>
    </article>
    ${isLast ? null : html`<div class="roadmap-line" aria-hidden="true"></div>`}
  </li>`;
}

export function render(): { meta: PageMeta; body: string } {
  const body = html`${pageHeader({
    eyebrow: "Roadmap",
    title: "Where TabNest is going",
    lead: "TabNest is built in four phases. Phase 1 is shipped; the rest is planned work that may change as it is designed. Nothing here is promised for a date.",
  })}

  <section class="section" style="padding-top:0">
    <div class="container narrow">
      <div class="callout" style="margin-bottom:2rem">
        <p style="margin-bottom:0.4rem">
          <strong>How to read this:</strong> <span class="badge badge--ok">Shipped</span> means it
          works today in version ${"0.1.0"}. <span class="badge">Planned</span> means it is designed
          and next. <span class="badge badge--brand">Future</span> means it belongs to a later phase
          and is still taking shape.
        </p>
        <p class="small" style="margin-bottom:0">
          Priorities can shift — data safety and Firefox compatibility always come before new
          features. If a phase changes materially, this page and the
          <a href="${href("changelog/")}">changelog</a> will say so.
        </p>
      </div>

      <ol class="roadmap">
        ${PHASES.map((item, index) => phase(item, index === PHASES.length - 1))}
      </ol>
    </div>
  </section>

  <section class="section section--soft">
    <div class="container narrow">
      ${sectionHeading({
        eyebrow: "Influence the roadmap",
        title: "Tell us what would actually help",
        lead: "Feature requests are read, and the ones that describe a real problem tend to shape later phases.",
      })}
      <div class="btn-row" style="margin-top:1.2rem">
        <a class="btn btn--primary" href="${href("contact/#features")}">Request a feature</a>
        <a class="btn btn--ghost" href="${href("faq/")}">Read the FAQ</a>
      </div>
      <p class="small muted" style="margin-top:1.2rem;margin-bottom:0">
        ${icons.check(14)} A note on scope: TabNest will stay Firefox-only, will keep storing data
        locally, and will not add accounts, analytics or cloud sync. Those are constraints, not
        backlog items.
      </p>
    </div>
  </section>

  ${ctaBand({
    title: "Phase 1 is ready now",
    body: "Search, deduplicate and save your tabs today — the features on this page that are marked shipped are all in the current release.",
    secondaryHref: "/features/",
    secondaryLabel: "See what shipped",
  })}`;

  return { meta, body: renderPage({ meta, body }) };
}
