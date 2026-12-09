/**
 * FAQ entries. Grounded in what the extension actually does (see the
 * extension source: src/features, src/core/storage.ts, manifest.json).
 */

export interface FaqEntry {
  id: string;
  category: FaqCategory;
  question: string;
  /** Plain text, or trusted inline HTML for links/code. */
  answer: string;
  /** Extra search keywords (not shown). */
  keywords?: string[];
}

export type FaqCategory =
  | "Getting started"
  | "Tabs & sessions"
  | "Privacy & data"
  | "Themes & language"
  | "Support";

export const FAQ_CATEGORIES: FaqCategory[] = [
  "Getting started",
  "Tabs & sessions",
  "Privacy & data",
  "Themes & language",
  "Support",
];

export const FAQ: FaqEntry[] = [
  {
    id: "which-browsers",
    category: "Getting started",
    question: "Which browsers does TabNest support?",
    answer:
      "TabNest is built exclusively for Mozilla Firefox desktop, version 109 or newer. It is not available for Chrome, Edge, Opera or Safari — the extension is written against Firefox's WebExtensions API on purpose.",
    keywords: ["chrome", "edge", "safari", "opera", "supported browser"],
  },
  {
    id: "how-to-install",
    category: "Getting started",
    question: "How do I install TabNest?",
    answer:
      'Open the Firefox Add-ons site (addons.mozilla.org) and install TabNest, or load it temporarily from the source: open <code>about:debugging#/runtime/this-firefox</code>, choose <em>Load Temporary Add-on</em> and select the <code>manifest.json</code> file from a built copy. The full walkthrough is on the <a href="/install/">installation guide</a>.',
    keywords: ["install", "setup", "about:debugging", "temporary add-on", "download"],
  },
  {
    id: "where-is-the-button",
    category: "Getting started",
    question: "The toolbar button is missing. Where is it?",
    answer:
      'Firefox keeps new extensions in the extensions menu (the puzzle-piece icon). Click it, then right-click TabNest and choose <em>Pin to Toolbar</em>. Alternatively press <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>T</kbd> to open the popup without the button.',
    keywords: ["missing button", "toolbar", "puzzle", "pin", "icon"],
  },
  {
    id: "keyboard-shortcuts",
    category: "Getting started",
    question: "What keyboard shortcuts are available?",
    answer:
      'Global shortcuts: <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>T</kbd> opens TabNest, <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>D</kbd> closes duplicates, <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>S</kbd> saves the current tabs as a session and <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>R</kbd> restores the most recently closed tab. Inside the popup, <kbd>Ctrl</kbd>+<kbd>K</kbd> focuses search, the arrow keys move through the list, <kbd>Enter</kbd> opens the highlighted tab, <kbd>Ctrl</kbd>+<kbd>W</kbd> closes it and <kbd>Esc</kbd> clears the search.',
    keywords: ["shortcut", "hotkey", "keyboard", "alt shift"],
  },
  {
    id: "search-tabs",
    category: "Tabs & sessions",
    question: "How does tab search work?",
    answer:
      "Type in the search box and TabNest filters the open tabs by both title and URL. Matching ignores case and works with Bangla text as well as English.",
    keywords: ["filter", "find", "search", "url"],
  },
  {
    id: "duplicates",
    category: "Tabs & sessions",
    question: "How are duplicate tabs detected?",
    answer:
      "Two tabs are duplicates when they point at exactly the same URL. When duplicates exist, a banner shows how many extra copies you have; one click closes them and keeps a single copy of each URL. Internal pages such as about: pages are ignored.",
    keywords: ["duplicate", "same url", "cleanup", "repeated tabs"],
  },
  {
    id: "sessions",
    category: "Tabs & sessions",
    question: "What is a session?",
    answer:
      "A session is a named snapshot of your open tabs. Give it a name, save it, and restore all of those tabs later. You can also export sessions to a JSON file and import them again on another Firefox profile.",
    keywords: ["session", "save tabs", "restore", "snapshot", "export", "import"],
  },
  {
    id: "save-all-close",
    category: "Tabs & sessions",
    question: 'What does "Save all & close" do, and is it safe?',
    answer:
      'It saves every open tab into a session first and only then closes them. If saving fails, nothing is closed. Your active tab is kept open so the window is never left empty, and you can restore everything from Saved sessions. Because closing tabs is not easily reversible, TabNest asks for confirmation before acting (this can be turned off in Settings).',
    keywords: ["close all", "bulk close", "save and close", "data loss"],
  },
  {
    id: "previous-session",
    category: "Tabs & sessions",
    question: 'How does "Restore previous session" work?',
    answer:
      'Firefox does not give extensions a native "restore previous session" API. Instead TabNest keeps its own automatic backup of your tabs — refreshed when Firefox starts or the extension starts — and restores from that backup when you ask it to.',
    keywords: ["previous session", "restore session", "crash recovery"],
  },
  {
    id: "recently-closed",
    category: "Tabs & sessions",
    question: "Can TabNest reopen a tab I closed earlier?",
    answer:
      "Yes. The Recently closed section lists tabs Firefox still remembers and reopens the one you pick. This uses Firefox's own session list, so it covers what Firefox itself can restore.",
    keywords: ["reopen", "closed tab", "undo close", "recently closed"],
  },
  {
    id: "data-collected",
    category: "Privacy & data",
    question: "What data does TabNest collect?",
    answer:
      "None. TabNest has no analytics, no telemetry, no advertising and no servers. It never sends your tabs, URLs, sessions or settings anywhere.",
    keywords: ["tracking", "analytics", "telemetry", "collect", "privacy"],
  },
  {
    id: "what-is-stored",
    category: "Privacy & data",
    question: "What is stored on my computer?",
    answer:
      "Three things, all in Firefox's local extension storage: your settings (theme, language, badge and confirmation preferences), the named sessions you save (tab titles and URLs), and one automatic previous-session backup. Nothing else is written.",
    keywords: ["storage", "local", "saved", "data", "sessions"],
  },
  {
    id: "permissions",
    category: "Privacy & data",
    question: "Why does TabNest need the permissions it asks for?",
    answer:
      'It requests three: <code>tabs</code> to list and manage your tabs, <code>sessions</code> to read and restore recently closed tabs, and <code>storage</code> to keep your sessions and settings locally. It requests no access to websites, and it does not read history, bookmarks, passwords or page content.',
    keywords: ["permission", "access", "tabs permission", "why"],
  },
  {
    id: "delete-data",
    category: "Privacy & data",
    question: "How do I delete everything TabNest stored?",
    answer:
      "Delete individual sessions in the popup, or remove the extension from about:addons — Firefox clears an extension's local storage when it is removed. You can also clear an extension's data from Firefox's storage settings.",
    keywords: ["delete", "remove", "uninstall", "clear data", "forget"],
  },
  {
    id: "themes",
    category: "Themes & language",
    question: "Does TabNest support dark mode?",
    answer:
      "Yes — Dark, Light and System. System follows your operating system's appearance and updates live when it changes. You can switch theme from the popup header or the settings page.",
    keywords: ["dark mode", "light", "theme", "system", "appearance"],
  },
  {
    id: "languages",
    category: "Themes & language",
    question: "Which languages are supported?",
    answer:
      "English and Bangla. TabNest follows Firefox's own language by default, and you can override it per-extension in the popup or settings page.",
    keywords: ["language", "bangla", "bengali", "english", "locale"],
  },
  {
    id: "badge",
    category: "Themes & language",
    question: "Can I hide the tab counter badge?",
    answer:
      "Yes. Turn off Show tab count badge in Settings, and the badge on the toolbar button disappears.",
    keywords: ["badge", "counter", "number", "toolbar"],
  },
  {
    id: "bug-report",
    category: "Support",
    question: "How do I report a bug?",
    answer:
      'Email <a href="mailto:requirepart@gmail.com">requirepart@gmail.com</a> or open an issue on <a href="https://github.com/haqueshahida3-cloud/Tabora-Smart-Tab-Manager/issues" rel="noopener">GitHub</a>. Include your Firefox version, the TabNest version, what you expected, what happened, and the steps to reproduce it. The <a href="/contact/">contact page</a> lists a copyable bug-report template.',
    keywords: ["bug", "issue", "report", "problem", "broken"],
  },
  {
    id: "feature-request",
    category: "Support",
    question: "How do I request a feature?",
    answer:
      'Send it to <a href="mailto:requirepart@gmail.com">requirepart@gmail.com</a> with the subject "Feature request" or open a GitHub issue. The <a href="/roadmap/">roadmap</a> shows what is already planned, so you can see whether your idea is coming.',
    keywords: ["feature", "request", "idea", "suggestion", "roadmap"],
  },
  {
    id: "is-it-free",
    category: "Support",
    question: "Is TabNest free?",
    answer:
      "Yes. TabNest is free and open source under the MIT licence. There is no account, no subscription and no paid tier.",
    keywords: ["free", "price", "cost", "paid", "open source"],
  },
];
