/**
 * 404 page. Built as a flat `404.html` so both GitHub Pages and
 * Cloudflare Pages serve it automatically, and marked noindex.
 */

import { html, raw } from "../lib/html.js";
import { renderPage, type PageMeta } from "../components/layout.js";
import { icons } from "../components/icons.js";
import { href } from "../lib/site.js";
import { NAV } from "../lib/site.js";

const meta: PageMeta = {
  path: "404.html",
  title: "Page not found",
  description: "That page does not exist. Here are the places most people are looking for.",
  noindex: true,
};

export function render(): { meta: PageMeta; body: string } {
  const suggestions = NAV.filter((item) => item.path !== "").slice(0, 6);

  const body = html`<section class="error-page">
    <div class="container narrow">
      <p class="error-code" aria-hidden="true">404</p>
      <h1>This page has been closed, like a tab</h1>
      <p class="lead">
        The address you followed does not exist on this site. It may have been renamed, or the link
        that sent you here may be out of date.
      </p>

      <div class="btn-row" style="justify-content:center;margin:1.6rem 0 2.4rem">
        <a class="btn btn--primary" href="${href("")}">${icons.arrowRight(16)} Back to the home page</a>
        <a class="btn btn--ghost" href="${href("install/")}">Install TabNest</a>
      </div>

      <div class="card" style="text-align:left">
        <h2 style="font-size:1.1rem">Popular pages</h2>
        <ul class="footer__list" style="columns:2;column-gap:2rem">
          ${raw(
            suggestions
              .map(
                (item) =>
                  html`<li><a href="${href(item.path)}">${item.label}</a></li>`.value,
              )
              .join(""),
          )}
          <li><a href="${href("help/")}">Troubleshooting</a></li>
          <li><a href="${href("contact/")}">Contact &amp; support</a></li>
        </ul>
      </div>

      <p class="small muted" style="margin-top:1.6rem">
        Think this is a broken link on our side?
        <a href="${href("contact/")}">Tell us where it was</a> and we will fix it.
      </p>
    </div>
  </section>`;

  return { meta, body: renderPage({ meta, body }) };
}
