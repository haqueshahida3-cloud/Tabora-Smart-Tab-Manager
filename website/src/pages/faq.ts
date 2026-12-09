/**
 * Searchable FAQ. Questions are grouped by category; the whole body is
 * server-rendered (works without JS) and the client layer filters it.
 */

import { html, raw, type HtmlValue } from "../lib/html.js";
import { renderPage, type PageMeta } from "../components/layout.js";
import { icons } from "../components/icons.js";
import { ctaBand } from "../components/sections.js";
import { FAQ, FAQ_CATEGORIES } from "../content/faq.js";
import { href, rewriteContentLinks } from "../lib/site.js";

const meta: PageMeta = {
  path: "faq/",
  title: "FAQ",
  description:
    "Answers to common questions about TabNest: installation, tab search, duplicates, sessions, permissions, privacy, themes, languages and support.",
  priority: "0.8",
  changefreq: "monthly",
  jsonLd: [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ.map((entry) => ({
        "@type": "Question",
        name: entry.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: entry.answer.replace(/<[^>]+>/g, ""),
        },
      })),
    },
  ],
};

function faqItem(entry: (typeof FAQ)[number]): HtmlValue {
  const searchable = [entry.question, entry.answer.replace(/<[^>]+>/g, ""), entry.category]
    .concat(entry.keywords ?? [])
    .join(" ");

  return html`<details class="faq-item" id="${entry.id}" data-search="${searchable}">
    <summary>${entry.question}</summary>
    <div class="faq-answer">
      <p>${raw(rewriteContentLinks(entry.answer))}</p>
    </div>
  </details>`;
}

export function render(): { meta: PageMeta; body: string } {
  const groups = FAQ_CATEGORIES.map(
    (category) => html`<div data-faq-group>
      <h2 class="faq-cat">${category}</h2>
      <div class="faq-list">
        ${FAQ.filter((entry) => entry.category === category).map((entry) => faqItem(entry))}
      </div>
    </div>`,
  );

  const body = html`<section class="section">
    <div class="container narrow">
      <p class="eyebrow">${icons.help(14)} Help centre</p>
      <h1>Frequently asked questions</h1>
      <p class="lead">
        ${FAQ.length} answers about installing TabNest, managing sessions, permissions and privacy.
        Search below, or browse by topic.
      </p>

      <div class="faq-search" style="margin-top:1.6rem">
        ${icons.search(17)}
        <label class="visually-hidden" for="faqSearch">Search the FAQ</label>
        <input
          type="search"
          id="faqSearch"
          placeholder="Search questions, e.g. “duplicates”, “privacy”, “shortcut”…"
          autocomplete="off"
        />
      </div>
      <p class="small muted" id="faqStatus" role="status" aria-live="polite"></p>

      <div id="faqList">${groups}</div>

      <p class="faq-empty" id="faqEmpty" hidden>
        No questions match that search. Try a different word, or
        <a href="${href("contact/")}">ask us directly</a>.
      </p>
    </div>
  </section>

  ${ctaBand({
    title: "Still stuck?",
    body: "Send us the details and we will help you sort it out. There is also a troubleshooting guide for the most common problems.",
    primaryLabel: "Contact support",
    primaryHref: "/contact/",
    secondaryHref: "/help/",
    secondaryLabel: "Troubleshooting guide",
  })}`;

  return { meta, body: renderPage({ meta, body }) };
}
