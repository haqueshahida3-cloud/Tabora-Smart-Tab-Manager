/**
 * Reusable page sections shared by several pages.
 */

import { html, type HtmlValue } from "../lib/html.js";
import { icons } from "./icons.js";
import { linkTarget } from "../lib/site.js";

export type IconName = keyof typeof icons;

/** Centered or left-aligned section heading block. */
export function sectionHeading(options: {
  eyebrow?: string;
  title: string;
  lead?: string;
  center?: boolean;
}): HtmlValue {
  return html`<div class="${options.center ? "center" : ""}">
    ${options.eyebrow ? html`<p class="eyebrow">${options.eyebrow}</p>` : null}
    <h2>${options.title}</h2>
    ${options.lead ? html`<p class="lead">${options.lead}</p>` : null}
  </div>`;
}

export interface FeatureCard {
  icon: IconName;
  title: string;
  body: string;
  /** Optional small tag, e.g. "Phase 1" or "Live". */
  tag?: string;
}

export function featureCard(card: FeatureCard, delayMs = 0): HtmlValue {
  const icon = icons[card.icon];
  return html`<article
    class="card card--hover"
    data-reveal
    style="--reveal-delay:${delayMs}ms"
  >
    <div class="card__icon" aria-hidden="true">${icon(22)}</div>
    <h3>${card.title}</h3>
    <p>${card.body}</p>
    ${card.tag ? html`<p class="badge badge--brand">${card.tag}</p>` : null}
  </article>`;
}

export function featureGrid(cards: FeatureCard[]): HtmlValue {
  return html`<div class="grid grid--3">
    ${cards.map((card, index) => featureCard(card, index * 60))}
  </div>`;
}

/** Closing call-to-action band. */
export function ctaBand(options: {
  title: string;
  body: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
}): HtmlValue {
  return html`<section class="section">
    <div class="container">
      <div class="cta" data-reveal>
        <h2>${options.title}</h2>
        <p class="lead">${options.body}</p>
        <div class="btn-row">
          <a class="btn btn--primary btn--lg" href="${linkTarget(options.primaryHref ?? "install/")}"
            >${options.primaryLabel ?? "Install TabNest"} ${icons.download(16)}</a
          >
          ${options.secondaryHref
            ? html`<a class="btn btn--ghost btn--lg" href="${linkTarget(options.secondaryHref)}"
                >${options.secondaryLabel ?? "Learn more"}</a
              >`
            : null}
        </div>
      </div>
    </div>
  </section>`;
}

/** Small page header used by inner pages. */
export function pageHeader(options: {
  eyebrow?: string;
  title: string;
  lead: string;
  updated?: string;
  /** Heading level for the title; 2 when a section already owns the h1. */
  level?: 1 | 2;
}): HtmlValue {
  const heading =
    options.level === 2
      ? html`<h2>${options.title}</h2>`
      : html`<h1>${options.title}</h1>`;
  return html`<section class="section" style="padding-bottom:1rem">
    <div class="container narrow">
      ${options.eyebrow ? html`<p class="eyebrow">${options.eyebrow}</p>` : null}
      ${heading}
      <p class="lead">${options.lead}</p>
      ${options.updated
        ? html`<p class="small muted">Last updated: <time datetime="${options.updated}"
            >${options.updated}</time
          ></p>`
        : null}
    </div>
  </section>`;
}
