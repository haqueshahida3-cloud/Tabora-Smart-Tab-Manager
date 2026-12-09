/**
 * Page registry. Order controls build order only; navigation lives in
 * `src/lib/site.ts`.
 *
 * Every entry is a directory route (`path/` → `path/index.html`). Flat
 * files such as `404.html` are built separately by the build script.
 */

import type { PageMeta } from "../components/layout.js";
import * as home from "./home.js";
import * as features from "./features.js";
import * as about from "./about.js";
import * as install from "./install.js";
import * as help from "./help.js";
import * as faq from "./faq.js";
import * as changelog from "./changelog.js";
import * as roadmap from "./roadmap.js";
import * as contact from "./contact.js";
import * as privacy from "./privacy.js";
import * as terms from "./terms.js";

export interface PageDefinition {
  /** Route path relative to the site root; "" is the home page. */
  path: string;
  render: () => { meta: PageMeta; body: string };
}

export const PAGES: PageDefinition[] = [
  { path: "", render: home.render },
  { path: "features/", render: features.render },
  { path: "install/", render: install.render },
  { path: "help/", render: help.render },
  { path: "faq/", render: faq.render },
  { path: "about/", render: about.render },
  { path: "changelog/", render: changelog.render },
  { path: "roadmap/", render: roadmap.render },
  { path: "contact/", render: contact.render },
  { path: "privacy/", render: privacy.render },
  { path: "terms/", render: terms.render },
];
