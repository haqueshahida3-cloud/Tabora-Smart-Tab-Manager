/**
 * Contact & support.
 *
 * There is no backend on this site, so the form composes an email in the
 * visitor's own mail client instead of pretending to submit to a server.
 * That is stated plainly on the page.
 */

import { html } from "../lib/html.js";
import { renderPage, type PageMeta } from "../components/layout.js";
import { icons } from "../components/icons.js";
import { pageHeader, sectionHeading } from "../components/sections.js";
import { SITE, href } from "../lib/site.js";

const meta: PageMeta = {
  path: "contact/",
  title: "Contact & support",
  description:
    "Get help with TabNest: support email, bug report and feature request instructions, and answers to common questions.",
  priority: "0.6",
  changefreq: "monthly",
};

const BUG_TEMPLATE = `TabNest version:
Firefox version:
Operating system:

What I expected to happen:

What actually happened:

Steps to reproduce:
1.
2.
3.

Anything else (screenshots welcome):`;

const FEATURE_TEMPLATE = `Feature I would like:

The problem it would solve:

How I would use it:

Is it already on the roadmap? (link):`;

function contactCards() {
  const cards = [
    {
      icon: icons.mail,
      title: "Email support",
      body: "The fastest route for help, bugs and privacy questions.",
      action: html`<a class="btn btn--primary btn--sm" href="mailto:${SITE.email}"
        >${SITE.email}</a
      >`,
    },
    {
      icon: icons.bug,
      title: "Report a bug",
      body: "Bugs are tracked publicly so others can follow the fix.",
      action: html`<a
        class="btn btn--ghost btn--sm"
        href="${SITE.githubIssues}"
        rel="noopener"
        >Open a GitHub issue</a
      >`,
    },
    {
      icon: icons.lightbulb,
      title: "Request a feature",
      body: "Check the roadmap first, then send your idea.",
      action: html`<a class="btn btn--ghost btn--sm" href="${href("roadmap/")}">See the roadmap</a>`,
    },
  ];

  return html`<div class="grid grid--3">
    ${cards.map(
      (card, index) => html`<article class="card" data-reveal style="--reveal-delay:${index * 60}ms">
        <div class="card__icon" aria-hidden="true">${card.icon(22)}</div>
        <h3>${card.title}</h3>
        <p>${card.body}</p>
        ${card.action}
      </article>`,
    )}
  </div>`;
}

function contactForm() {
  return html`<form class="form" id="contactForm" data-mailto="${SITE.email}" novalidate>
    <div class="grid grid--2" style="gap:1rem">
      <div class="field">
        <label for="name">Your name</label>
        <input
          type="text"
          id="name"
          name="name"
          autocomplete="name"
          required
          minlength="2"
          aria-describedby="name-error"
        />
        <span class="error" id="name-error" data-error-for="name" role="alert"></span>
      </div>
      <div class="field">
        <label for="email">Your email</label>
        <input
          type="email"
          id="email"
          name="email"
          autocomplete="email"
          required
          aria-describedby="email-error"
        />
        <span class="error" id="email-error" data-error-for="email" role="alert"></span>
      </div>
    </div>

    <div class="field">
      <label for="category">What is this about?</label>
      <select id="category" name="category">
        <option value="Support question">Support question</option>
        <option value="Bug report">Bug report</option>
        <option value="Feature request">Feature request</option>
        <option value="Privacy enquiry">Privacy enquiry</option>
        <option value="Something else">Something else</option>
      </select>
    </div>

    <div class="field">
      <label for="subject">Subject</label>
      <input
        type="text"
        id="subject"
        name="subject"
        required
        minlength="3"
        aria-describedby="subject-error"
      />
      <span class="error" id="subject-error" data-error-for="subject" role="alert"></span>
    </div>

    <div class="field">
      <label for="message">Message</label>
      <textarea
        id="message"
        name="message"
        required
        minlength="20"
        aria-describedby="message-error message-hint"
      ></textarea>
      <span class="hint" id="message-hint"
        >Please include your Firefox and TabNest versions if you are reporting a problem.</span
      >
      <span class="error" id="message-error" data-error-for="message" role="alert"></span>
    </div>

    <div class="btn-row">
      <button type="submit" class="btn btn--primary">${icons.mail(16)} Compose email</button>
      <span class="small muted">Opens your email app — nothing is sent from this page.</span>
    </div>

    <div class="form__status" id="formStatus" role="status" aria-live="polite"></div>
  </form>`;
}

export function render(): { meta: PageMeta; body: string } {
  const body = html`${pageHeader({
    eyebrow: "Support",
    title: "Contact & support",
    lead: "TabNest is maintained by a small team. Support happens over email and public GitHub issues — there is no ticket system and no chatbot, just people reading your message.",
  })}

  <section class="section" style="padding-top:1rem">
    <div class="container">
      <h2 class="visually-hidden">Ways to get in touch</h2>
      ${contactCards()}
    </div>
  </section>

  <section class="section section--soft">
    <div class="container">
      <div class="doc-layout doc-layout--sidebar">
        <aside class="doc-sidebar" aria-label="On this page">
          <h2>On this page</h2>
          <ul>
            <li><a href="#form">Send a message</a></li>
            <li><a href="#bugs">Report a bug</a></li>
            <li><a href="#features">Request a feature</a></li>
            <li><a href="#privacy">Privacy enquiries</a></li>
            <li><a href="#response">Response times</a></li>
          </ul>
        </aside>

        <div>
          <h2 id="form">Send a message</h2>
          <p class="lead" style="margin-bottom:1.2rem">
            Fill this in and we will open your own email app with everything ready to send.
            <strong>This site has no backend</strong>, so the form cannot deliver anything by itself.
          </p>
          <div class="callout" style="margin-bottom:1.5rem">
            <p>
              <strong>Why email instead of a web form?</strong> A form that posts to a server would
              mean collecting your message on someone else's computer and putting a third party
              between you and us. TabNest has no servers, and this site keeps it that way.
            </p>
            <p class="small" style="margin-bottom:0">
              Prefer to write directly? Email
              <a href="mailto:${SITE.email}">${SITE.email}</a>.
            </p>
          </div>
          ${contactForm()}
        </div>
      </div>
    </div>
  </section>

  <section class="section" id="bugs">
    <div class="container narrow">
      ${sectionHeading({
        eyebrow: "Bugs",
        title: "How to report a bug",
        lead: "A good report gets fixed faster. Include the information below and we can usually reproduce the problem immediately.",
      })}

      <div class="grid grid--2" style="margin-top:1.6rem">
        <div class="card">
          <h3>Where to send it</h3>
          <ul>
            <li>
              <a href="${SITE.githubIssues}" rel="noopener">GitHub issues</a> — public, so others
              can follow along (preferred).
            </li>
            <li>
              Or email <a href="mailto:${SITE.email}">${SITE.email}</a> with the subject
              <code>Bug: short description</code>.
            </li>
          </ul>
          <p class="small muted" style="margin-bottom:0">
            Found a security problem? Please email rather than opening a public issue.
          </p>
        </div>
        <div class="card">
          <h3>What to include</h3>
          <ul>
            <li>TabNest version (shown at the bottom of the popup)</li>
            <li>Firefox version (from <code>about:support</code>)</li>
            <li>Operating system</li>
            <li>What you expected, and what actually happened</li>
            <li>Numbered steps to reproduce it</li>
            <li>Screenshots or a recording, if you can</li>
          </ul>
        </div>
      </div>

      <h3 style="margin-top:2rem">Copyable template</h3>
      <div class="copybox">
        <span id="bugTemplate">${BUG_TEMPLATE}</span>
        <button
          type="button"
          class="btn btn--ghost btn--sm"
          data-copy="${BUG_TEMPLATE}"
          data-copy-label="Copy template"
        >
          Copy template
        </button>
      </div>
      <p class="small muted" style="margin-top:0.75rem">
        Before reporting, it is worth checking the
        <a href="${href("help/")}">troubleshooting guide</a> and the
        <a href="${href("faq/")}">FAQ</a> — many problems have a one-line fix.
      </p>
    </div>
  </section>

  <section class="section section--soft" id="features">
    <div class="container narrow">
      ${sectionHeading({
        eyebrow: "Ideas",
        title: "How to request a feature",
        lead: "Tell us the problem, not just the solution. That usually leads to a better design.",
      })}

      <ol class="steps" style="margin-top:1.6rem">
        <li>
          <h3>Check the roadmap</h3>
          <p>
            Phases 2–4 already plan groups, bookmarks, tab suspension, notes and a side panel.
            If your idea is there, a note about how you would use it is still valuable.
          </p>
        </li>
        <li>
          <h3>Describe the problem</h3>
          <p>What are you trying to get done, and where does TabNest get in the way?</p>
        </li>
        <li>
          <h3>Send it</h3>
          <p>
            Email <a href="mailto:${SITE.email}">${SITE.email}</a> with the subject
            <code>Feature request: …</code>, or open a GitHub issue.
          </p>
        </li>
      </ol>

      <div class="copybox" style="margin-top:1.5rem">
        <span>${FEATURE_TEMPLATE.split("\n")[0]}</span>
        <button
          type="button"
          class="btn btn--ghost btn--sm"
          data-copy="${FEATURE_TEMPLATE}"
          data-copy-label="Copy template"
        >
          Copy template
        </button>
      </div>

      <p class="small muted" style="margin-top:1rem">
        Please do not send feature requests privately expecting a commitment — ideas are prioritised
        on the <a href="${href("roadmap/")}">roadmap</a> against data-safety and Firefox compatibility work.
      </p>
    </div>
  </section>

  <section class="section" id="privacy">
    <div class="container narrow">
      ${sectionHeading({
        eyebrow: "Privacy",
        title: "Privacy enquiries",
        lead: "Questions about what TabNest stores, or about this website, are welcome and taken seriously.",
      })}
      <p style="margin-top:1.2rem">
        Email <a href="mailto:${SITE.email}">${SITE.email}</a> with the subject
        <code>Privacy</code>. Because TabNest has no server-side data, there is normally nothing to
        locate or delete on our side — but if you believe the <a href="${href("privacy/")}">privacy policy</a>
        is inaccurate, or the extension behaves differently from what it describes, please tell us
        and we will investigate and correct it.
      </p>
      <div class="callout callout--ok">
        <p style="margin-bottom:0">
          You do not need to identify yourself to ask a privacy question, and you do not need to
          send any personal data. Please do not include session exports or lists of the sites you
          visit unless it is strictly necessary to explain the issue.
        </p>
      </div>
    </div>
  </section>

  <section class="section section--soft" id="response">
    <div class="container narrow">
      ${sectionHeading({ eyebrow: "Expectations", title: "Response times" })}
      <p style="margin-top:1rem">
        TabNest is maintained by volunteers alongside other work, so there is no guaranteed response
        time and no service-level agreement. Most messages get a reply within a few days. Well-scoped
        bug reports with reproduction steps are handled first; feature requests are reviewed when the
        roadmap is next planned.
      </p>
      <p class="small muted" style="margin-bottom:0">
        This site is not a commercial support service, and no purchase or subscription exists that
        would create a support obligation.
      </p>
    </div>
  </section>`;

  return { meta, body: renderPage({ meta, body }) };
}
