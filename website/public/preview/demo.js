/**
 * Live preview harness for the TabNest popup.
 *
 * The website hosts the extension's REAL popup markup and stylesheet
 * (copied from src/popup at build time) and renders them with a small
 * script that mirrors the extension's own render functions. That gives
 * visitors an honest preview without a screenshot — but it is a preview:
 * no browser APIs are touched, the buttons are inert, and nothing is
 * stored.
 *
 * Keep the row markup in sync with src/popup/index.ts.
 */
(function () {
  "use strict";

  var DEMO_TABS = [
    { id: 1, title: "TabNest — Smart Tab Manager", url: "https://addons.mozilla.org/firefox/", active: true, pinned: true, muted: false, favicon: "🦊" },
    { id: 2, title: "MDN Web Docs — tabs API", url: "https://developer.mozilla.org/docs/Mozilla/Add-ons/WebExtensions/API/tabs", active: false, pinned: false, muted: false, favicon: "📘" },
    { id: 3, title: "GitHub — Tabora-Smart-Tab-Manager", url: "https://github.com/haqueshahida3-cloud/Tabora-Smart-Tab-Manager", active: false, pinned: false, muted: false, favicon: "🐙" },
    { id: 4, title: "MDN Web Docs — tabs API", url: "https://developer.mozilla.org/docs/Mozilla/Add-ons/WebExtensions/API/tabs", active: false, pinned: false, muted: false, favicon: "📘" },
    { id: 5, title: "Designing calmer interfaces", url: "https://example.com/design/calmer-interfaces", active: false, pinned: false, muted: true, favicon: "🎧" },
    { id: 6, title: "Firefox release notes", url: "https://www.mozilla.org/firefox/releases/", active: false, pinned: false, muted: false, favicon: "📝" }
  ];

  var DEMO_SESSIONS = [
    { id: "demo-1", name: "Client research", tabs: 8, updated: "9 Dec 2026, 10:42" },
    { id: "demo-2", name: "Reading — privacy", tabs: 5, updated: "8 Dec 2026, 21:05" }
  ];

  var DEMO_CLOSED = [
    { title: "WebExtensions permissions explained", url: "developer.mozilla.org" },
    { title: "CSS container queries", url: "web.dev" }
  ];

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function displayHost(url) {
    try {
      return new URL(url).host.replace(/^www\./, "");
    } catch (error) {
      return url;
    }
  }

  function tabRow(tab) {
    return (
      '<li class="tab-row' +
      (tab.active ? " is-active" : "") +
      '" role="option" aria-selected="' +
      (tab.active ? "true" : "false") +
      '" tabindex="0" data-tab-id="' +
      tab.id +
      '">' +
      '<span class="tab-favicon" aria-hidden="true">' +
      tab.favicon +
      "</span>" +
      '<span class="tab-main">' +
      '<span class="tab-title">' +
      escapeHtml(tab.title) +
      "</span>" +
      '<span class="tab-url">' +
      escapeHtml(displayHost(tab.url)) +
      "</span>" +
      "</span>" +
      '<span class="tab-badges">' +
      (tab.pinned ? '<span class="badge">Pinned</span>' : "") +
      (tab.muted ? '<span class="badge">Muted</span>' : "") +
      "</span>" +
      '<span class="tab-actions">' +
      '<button type="button" class="tab-action" title="Pin tab" aria-label="Pin tab">📍</button>' +
      '<button type="button" class="tab-action" title="Mute tab" aria-label="Mute tab">🔇</button>' +
      '<button type="button" class="tab-action" title="Duplicate tab" aria-label="Duplicate tab">⧉</button>' +
      '<button type="button" class="tab-action" title="Move left" aria-label="Move left">←</button>' +
      '<button type="button" class="tab-action" title="Move right" aria-label="Move right">→</button>' +
      '<button type="button" class="tab-action is-danger" title="Close tab" aria-label="Close tab">✕</button>' +
      "</span>" +
      "</li>"
    );
  }

  function sessionRow(session) {
    return (
      '<li class="session-row">' +
      '<span class="session-main">' +
      '<span class="session-name">' + escapeHtml(session.name) + "</span>" +
      '<span class="session-meta">' + session.tabs + " · " + escapeHtml(session.updated) + "</span>" +
      "</span>" +
      '<button type="button" class="button button-small">Restore</button>' +
      '<button type="button" class="button button-small button-ghost">Delete</button>' +
      "</li>"
    );
  }

  function closedRow(tab) {
    return (
      '<li class="closed-row">' +
      '<span class="closed-main">' +
      '<span class="closed-title">' + escapeHtml(tab.title) + "</span>" +
      '<span class="closed-url">' + escapeHtml(tab.url) + "</span>" +
      "</span>" +
      '<button type="button" class="button button-small">Reopen</button>' +
      "</li>"
    );
  }

  function render(filter) {
    var query = String(filter || "").toLowerCase().trim();
    var visible = DEMO_TABS.filter(function (tab) {
      if (!query) return true;
      return (
        tab.title.toLowerCase().indexOf(query) !== -1 ||
        tab.url.toLowerCase().indexOf(query) !== -1
      );
    });

    var list = document.getElementById("tabsList");
    var empty = document.getElementById("tabsEmpty");
    if (list) list.innerHTML = visible.map(tabRow).join("");
    if (empty) {
      empty.hidden = visible.length > 0;
      empty.textContent = "No tabs match your search.";
    }
    return visible.length;
  }

  function init() {
    // Counts and badges
    var count = document.getElementById("tabCount");
    if (count) count.textContent = DEMO_TABS.length + " tabs open";

    var banner = document.getElementById("duplicatesBanner");
    var bannerText = document.getElementById("duplicatesText");
    var duplicates = DEMO_TABS.length - new Set(DEMO_TABS.map(function (t) { return t.url; })).size;
    if (banner && bannerText) {
      banner.hidden = duplicates === 0;
      bannerText.textContent = duplicates + " duplicate tab" + (duplicates === 1 ? "" : "s") + " found";
    }

    render("");

    var sessionsList = document.getElementById("sessionsList");
    if (sessionsList) sessionsList.innerHTML = DEMO_SESSIONS.map(sessionRow).join("");
    var sessionsEmpty = document.getElementById("sessionsEmpty");
    if (sessionsEmpty) sessionsEmpty.hidden = true;

    var closedList = document.getElementById("closedList");
    if (closedList) closedList.innerHTML = DEMO_CLOSED.map(closedRow).join("");
    var closedEmpty = document.getElementById("closedEmpty");
    if (closedEmpty) closedEmpty.hidden = true;

    // Live search is genuinely interactive — it is the feature being shown.
    var search = document.getElementById("searchInput");
    if (search) {
      search.addEventListener("input", function () {
        render(search.value);
      });
      search.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
          search.value = "";
          render("");
        }
      });
    }

    // Everything else is inert: make that explicit instead of pretending.
    document.addEventListener("click", function (event) {
      var button = event.target.closest("button");
      if (!button) return;
      event.preventDefault();
      var toast = document.getElementById("toast");
      if (toast) {
        toast.textContent = "Preview only — this button works inside the extension.";
        toast.hidden = false;
        window.clearTimeout(init._timer);
        init._timer = window.setTimeout(function () {
          toast.hidden = true;
        }, 2600);
      }
    });

    // Theme menu drives the real popup's own data-theme attribute.
    var theme = document.getElementById("themeSelect");
    if (theme) {
      theme.value = document.documentElement.dataset.theme === "light" ? "light" : "dark";
      theme.addEventListener("change", function () {
        document.documentElement.dataset.theme = theme.value;
      });
    }

    // Follow the site theme.
    document.addEventListener("tabnest:theme", function (event) {
      if (theme) theme.value = event.detail;
      document.documentElement.dataset.theme = event.detail;
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
