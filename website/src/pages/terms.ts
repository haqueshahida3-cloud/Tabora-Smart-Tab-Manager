/**
 * Terms of Service.
 *
 * Deliberately avoids inventing a company, registration number, address
 * or any other legal identity that does not exist. The operator is
 * described honestly as the project's maintainer, contactable by email.
 */

import { html, raw } from "../lib/html.js";
import { renderPage, type PageMeta } from "../components/layout.js";
import { pageHeader } from "../components/sections.js";
import { SITE, href } from "../lib/site.js";

const meta: PageMeta = {
  path: "terms/",
  title: "Terms of service",
  description:
    "The terms that apply when you install and use the TabNest Firefox extension or visit this website.",
  priority: "0.5",
  changefreq: "yearly",
};

const SECTIONS = [
  ["acceptance", "Acceptance of these terms"],
  ["licence", "Licence to use"],
  ["acceptable-use", "Acceptable use"],
  ["responsibilities", "Your responsibilities"],
  ["limitations", "Software limitations"],
  ["ip", "Intellectual property"],
  ["third-party", "Third-party services"],
  ["disclaimer", "Disclaimer of warranty"],
  ["liability", "Limitation of liability"],
  ["changes", "Updates and changes"],
  ["termination", "Termination"],
  ["law", "Governing terms"],
  ["contact", "Contact"],
];

function sidebar(): ReturnType<typeof html> {
  return html`<aside class="doc-sidebar" aria-label="On this page">
    <p class="doc-sidebar__title">On this page</p>
    <ul>
      ${raw(
        SECTIONS.map(
          ([id, label]) => html`<li><a href="${href(`terms/#${id}`)}">${label}</a></li>`.value,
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
          title: "Terms of service",
          lead: "These terms apply when you install or use the TabNest extension, or when you use this website. They are written to be readable rather than to hide anything.",
          updated: SITE.lastUpdated,
        })}

        <p class="callout">
          <strong>Please read these terms before installing TabNest.</strong> By installing the
          extension or using this website, you agree to them. If you do not agree, please do not
          install or use TabNest.
        </p>

        <h2 id="acceptance">1. Acceptance of these terms</h2>
        <p>
          These terms form an agreement between you and the TabNest project ("TabNest", "we", "us").
          TabNest is an open-source project maintained by its contributors and is not a registered
          company; there is no company registration, business address or other legal entity to
          disclose. The project can be contacted at
          <a href="mailto:${SITE.email}">${SITE.email}</a>.
        </p>

        <h2 id="licence">2. Licence to use</h2>
        <p>
          TabNest's source code is released under the <strong>MIT licence</strong>. That licence
          governs your rights to use, copy, modify and redistribute the code, and it takes precedence
          over these terms for anything it covers. In short, you may use, modify and share the
          software, provided you keep the copyright and licence notice.
        </p>
        <p>
          These terms additionally govern your use of the published extension and this website as a
          service — for example, they set out acceptable use and the limits of our liability.
        </p>

        <h2 id="acceptable-use">3. Acceptable use</h2>
        <p>You agree not to:</p>
        <ul>
          <li>
            use TabNest in a way that breaks any applicable law, or to infringe anyone else's rights;
          </li>
          <li>
            redistribute a modified version of the extension in a way that misrepresents it as the
            official TabNest release, or that removes the licence notices;
          </li>
          <li>
            use TabNest to interfere with another person's device, data or privacy — for example by
            packaging it with malicious code, spyware or unwanted tracking;
          </li>
          <li>
            present TabNest as being endorsed by Mozilla or affiliated with Mozilla when it is not;
          </li>
          <li>
            attempt to use this website to distribute malware, spam, or unlawful content, or to
            overload or probe it in ways that are not ordinary use.
          </li>
        </ul>

        <h2 id="responsibilities">4. Your responsibilities</h2>
        <ul>
          <li>
            <strong>Your data is yours to manage.</strong> Saved sessions and settings live on your
            own device. Keep backups of anything you cannot afford to lose. Uninstalling the
            extension removes its stored sessions and settings.
          </li>
          <li>
            <strong>Check what you close.</strong> TabNest can close many tabs at once. It saves a
            session first and asks for confirmation by default, but you remain responsible for the
            actions you confirm.
          </li>
          <li>
            <strong>Review files you import.</strong> Imported session files are validated, but you
            should only import files you trust.
          </li>
          <li>
            <strong>Keep Firefox and the extension up to date</strong> so that you receive fixes.
          </li>
          <li>
            <strong>You must be old enough</strong> to consent to using software in your
            jurisdiction, or have a guardian's permission.
          </li>
        </ul>

        <h2 id="limitations">5. Software limitations</h2>
        <p>
          TabNest is provided as-is and has known boundaries, which are documented rather than
          hidden:
        </p>
        <ul>
          <li>
            <strong>Firefox only.</strong> TabNest is built exclusively for Mozilla Firefox 109 and
            newer on desktop. It does not work in other browsers.
          </li>
          <li>
            <strong>No native previous-session API.</strong> Firefox does not expose one to
            extensions, so TabNest keeps its own automatic backup of your tabs and restores from
            that. The backup reflects the last time it was refreshed, not necessarily the exact
            moment before something went wrong.
          </li>
          <li>
            <strong>Save all &amp; close keeps your active tab open</strong>, so the browser window
            is never left empty.
          </li>
          <li>
            <strong>Restricted pages.</strong> Firefox blocks extensions from reading or controlling
            certain internal pages, and TabNest refuses to act on them rather than failing silently.
          </li>
          <li>
            <strong>Recently closed tabs are limited by Firefox</strong> to what Firefox itself still
            remembers.
          </li>
          <li>
            <strong>Feature scope.</strong> Only the features documented on this site are included.
            Planned features on the <a href="${href("roadmap/")}">roadmap</a> may change or never ship.
          </li>
        </ul>

        <h2 id="ip">6. Intellectual property</h2>
        <p>
          The TabNest name, its logo and the design of this website belong to the TabNest project.
          The source code is licensed under the MIT licence as described in section 2.
        </p>
        <p>
          Mozilla, Firefox and the Firefox logo are trademarks of the Mozilla Foundation. TabNest is
          an independent project: it is <strong>not affiliated with, endorsed by or sponsored by
          Mozilla</strong>. Other product names mentioned on this site belong to their respective
          owners.
        </p>

        <h2 id="third-party">7. Third-party services</h2>
        <p>
          The extension itself bundles no third-party services and contacts no external server. The
          extension may be downloaded through Mozilla Add-ons, and the source is hosted on GitHub;
          your use of those platforms is governed by their own terms and policies. This website's
          hosting provider delivers the pages you are reading under its own terms.
        </p>

        <h2 id="disclaimer">8. Disclaimer of warranty</h2>
        <p>
          To the fullest extent permitted by law, TabNest is provided
          <strong>"as is" and "as available", without warranties of any kind</strong>, whether
          express, implied or statutory, including implied warranties of merchantability, fitness
          for a particular purpose, accuracy and non-infringement. We do not warrant that the
          extension will be uninterrupted, error-free, or free of data loss, or that it will meet
          your particular requirements.
        </p>
        <p>
          You use TabNest at your own risk. Some jurisdictions do not allow certain warranties to be
          excluded, so parts of this section may not apply to you.
        </p>

        <h2 id="liability">9. Limitation of liability</h2>
        <p>
          To the fullest extent permitted by law, the TabNest project and its contributors will not
          be liable for any indirect, incidental, special, consequential or punitive damages, or for
          any loss of data, loss of tabs or sessions, loss of profits, or loss of goodwill, arising
          out of or relating to your use of, or inability to use, TabNest or this website — whether
          based on warranty, contract, tort or any other legal theory, and whether or not we were
          advised of the possibility of such damage.
        </p>
        <p>
          Because TabNest is provided free of charge, our total aggregate liability for any claim
          relating to it will not exceed the amount you paid for it, which is zero. Nothing in these
          terms excludes or limits liability that cannot lawfully be excluded or limited, including
          liability for death or personal injury caused by negligence, or for fraud.
        </p>

        <h2 id="changes">10. Updates and changes to these terms</h2>
        <p>
          TabNest is under active development and may change, add or remove features at any time.
          We may also update these terms — for example to reflect a new feature or a change in the
          law.
        </p>
        <ul>
          <li>
            Material changes will be published on this page with a new "last updated" date and noted
            in the <a href="${href("changelog/")}">changelog</a>.
          </li>
          <li>
            Continuing to use TabNest after a change means you accept the updated terms. If you do
            not accept them, you can stop using the extension and uninstall it.
          </li>
          <li>
            Because the extension stores data locally and collects nothing, changes to these terms
            cannot retroactively change what has already happened to your data.
          </li>
        </ul>

        <h2 id="termination">11. Termination</h2>
        <p>
          You may stop using TabNest at any time by uninstalling it. We may discontinue the project
          or a feature at any time. Sections that by their nature should survive termination — in
          particular the intellectual property, disclaimer, liability and governing-terms sections —
          continue to apply afterwards.
        </p>

        <h2 id="law">12. Governing terms</h2>
        <p>
          These terms are not governed by any single national law chosen by the project, because the
          project has no registered legal entity. They are intended to be interpreted according to
          the law that applies to you where mandatory consumer protections exist, and those
          protections are not excluded by anything written here. If any provision is found
          unenforceable, the remaining provisions stay in effect.
        </p>

        <h2 id="contact">13. Contact</h2>
        <p>
          Questions about these terms: <a href="mailto:${SITE.email}">${SITE.email}</a>, or use the
          <a href="${href("contact/")}">contact page</a>.
        </p>
        <p>
          <strong>Last updated:</strong> <time datetime="${SITE.lastUpdated}">${SITE.lastUpdated}</time
          >.
        </p>
      </div>
    </div>
  </section>`;

  const body = html`${content}`;
  return { meta, body: renderPage({ meta, body }) };
}
