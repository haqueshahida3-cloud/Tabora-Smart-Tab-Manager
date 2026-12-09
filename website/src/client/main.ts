/**
 * Progressive enhancements. The site is fully readable without this file;
 * everything here is an optional convenience.
 *
 *  - theme toggle with localStorage persistence
 *  - mobile navigation toggle
 *  - scroll reveal animations (respects reduced motion)
 *  - FAQ live search + deep-link open
 *  - copy-to-clipboard buttons
 *  - contact form validation with mailto fallback (no backend)
 *  - footer year
 */

const THEME_KEY = "tabnest-theme";
const root = document.documentElement;

/* ------------------------------------------------------------- theme */
function currentTheme(): "light" | "dark" {
  return root.getAttribute("data-theme") === "light" ? "light" : "dark";
}

function applyTheme(theme: "light" | "dark"): void {
  root.setAttribute("data-theme", theme);
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* storage blocked — theme still applies for this page view */
  }
  syncThemeButton(theme);
  document.dispatchEvent(new CustomEvent("tabnest:theme", { detail: theme }));
}

function syncThemeButton(theme: "light" | "dark"): void {
  const button = document.getElementById("themeToggle");
  if (!button) return;
  const next = theme === "light" ? "dark" : "light";
  button.setAttribute("aria-label", `Switch to ${next} theme`);
  button.setAttribute("aria-pressed", theme === "light" ? "true" : "false");
  button.querySelectorAll<HTMLElement>("[data-theme-icon]").forEach((icon) => {
    icon.hidden = icon.dataset.themeIcon !== theme;
  });
}

function initTheme(): void {
  syncThemeButton(currentTheme());

  document.getElementById("themeToggle")?.addEventListener("click", () => {
    applyTheme(currentTheme() === "light" ? "dark" : "light");
  });

  // Follow the OS only while the visitor has not chosen a theme.
  window.matchMedia("(prefers-color-scheme: light)").addEventListener("change", (event) => {
    let stored: string | null;
    try {
      stored = localStorage.getItem(THEME_KEY);
    } catch {
      stored = null;
    }
    if (stored === "light" || stored === "dark") return;
    root.setAttribute("data-theme", event.matches ? "light" : "dark");
    syncThemeButton(currentTheme());
  });
}

/* -------------------------------------------------------- mobile nav */
function initNav(): void {
  const toggle = document.getElementById("navToggle");
  const nav = document.getElementById("siteNav");
  if (!toggle || !nav) return;

  const setOpen = (open: boolean): void => {
    nav.dataset.open = String(open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    toggle.querySelectorAll<HTMLElement>("[data-nav-icon]").forEach((icon) => {
      icon.hidden = icon.dataset.navIcon !== (open ? "open" : "closed");
    });
  };

  toggle.addEventListener("click", () => setOpen(nav.dataset.open !== "true"));
  nav.addEventListener("click", (event) => {
    if ((event.target as HTMLElement).closest("a")) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.dataset.open === "true") {
      setOpen(false);
      toggle.focus();
    }
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) setOpen(false);
  });
}

/* ------------------------------------------------------ scroll reveal */
function initReveal(): void {
  const items = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
  if (items.length === 0) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.06 },
  );

  items.forEach((item) => observer.observe(item));
}

/* ----------------------------------------------------------- FAQ search */
function initFaqSearch(): void {
  const input = document.getElementById("faqSearch") as HTMLInputElement | null;
  const list = document.getElementById("faqList");
  if (!input || !list) return;

  const items = Array.from(list.querySelectorAll<HTMLDetailsElement>(".faq-item"));
  const empty = document.getElementById("faqEmpty");
  const status = document.getElementById("faqStatus");
  const categories = Array.from(document.querySelectorAll<HTMLElement>("[data-faq-group]"));

  const normalize = (value: string): string => value.toLowerCase().replace(/\s+/g, " ").trim();

  const apply = (): void => {
    const query = normalize(input.value);
    let visible = 0;

    for (const item of items) {
      const haystack = normalize(
        `${item.dataset.search ?? ""} ${item.querySelector("summary")?.textContent ?? ""} ${
          item.querySelector(".faq-answer")?.textContent ?? ""
        }`,
      );
      const match = query === "" || haystack.includes(query);
      item.hidden = !match;
      if (match) visible += 1;
      else if (item.open) item.open = false;
    }

    for (const group of categories) {
      const hasVisible = Array.from(group.querySelectorAll<HTMLElement>(".faq-item")).some(
        (item) => !item.hidden,
      );
      group.hidden = !hasVisible;
    }

    if (empty) empty.hidden = visible !== 0;
    if (status) {
      status.textContent =
        query === "" ? "" : `${visible} question${visible === 1 ? "" : "s"} match “${input.value}”`;
    }
  };

  input.addEventListener("input", apply);
  input.addEventListener("search", apply);

  // Open the question a #hash points at, then keep search usable.
  const fromHash = (): void => {
    const id = decodeURIComponent(window.location.hash.replace(/^#/, ""));
    if (!id) return;
    const target = document.getElementById(id);
    if (target instanceof HTMLDetailsElement && target.classList.contains("faq-item")) {
      input.value = "";
      apply();
      target.open = true;
      target.scrollIntoView({ block: "center" });
      target.querySelector("summary")?.focus({ preventScroll: true });
    }
  };

  fromHash();
  window.addEventListener("hashchange", fromHash);
  apply();
}

/* ------------------------------------------------------------- copy */
function initCopy(): void {
  document.querySelectorAll<HTMLButtonElement>("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const value = button.dataset.copy ?? "";
      const label = button.dataset.copyLabel ?? "Copy";
      try {
        await navigator.clipboard.writeText(value);
        button.textContent = "Copied";
      } catch {
        // Clipboard API can be unavailable (permissions/insecure context).
        button.textContent = "Select & copy";
        window.prompt("Copy this:", value);
      }
      window.setTimeout(() => {
        button.textContent = label;
      }, 2000);
    });
  });
}

/* ---------------------------------------------------- contact form */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function initContactForm(): void {
  const form = document.getElementById("contactForm") as HTMLFormElement | null;
  if (!form) return;

  const status = document.getElementById("formStatus");
  const mailto = form.dataset.mailto ?? "requirepart@gmail.com";

  const field = (name: string): HTMLInputElement | HTMLTextAreaElement | null =>
    form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement | null;

  const setError = (name: string, message: string): boolean => {
    const errorEl = form.querySelector<HTMLElement>(`[data-error-for="${name}"]`);
    const input = field(name);
    if (errorEl) errorEl.textContent = message;
    if (input) input.setAttribute("aria-invalid", message ? "true" : "false");
    return message === "";
  };

  const validate = (): boolean => {
    const name = field("name")?.value.trim() ?? "";
    const email = field("email")?.value.trim() ?? "";
    const subject = field("subject")?.value.trim() ?? "";
    const message = field("message")?.value.trim() ?? "";

    let ok = true;
    ok = setError("name", name.length >= 2 ? "" : "Please enter your name.") && ok;
    ok = setError(
      "email",
      EMAIL_RE.test(email) ? "" : "Please enter a valid email address.",
    ) && ok;
    ok = setError("subject", subject.length >= 3 ? "" : "Please add a short subject.") && ok;
    ok = setError(
      "message",
      message.length >= 20 ? "" : "Please describe your message in at least 20 characters.",
    ) && ok;
    return ok;
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!validate()) {
      const firstInvalid = form.querySelector<HTMLElement>('[aria-invalid="true"]');
      firstInvalid?.focus();
      if (status) {
        status.textContent = "Please fix the highlighted fields and try again.";
      }
      return;
    }

    const name = field("name")?.value.trim() ?? "";
    const email = field("email")?.value.trim() ?? "";
    const subject = field("subject")?.value.trim() ?? "";
    const message = field("message")?.value.trim() ?? "";
    const category = (document.getElementById("category") as HTMLSelectElement | null)?.value;

    const body = [
      `From: ${name} <${email}>`,
      category ? `Topic: ${category}` : "",
      "",
      message,
      "",
      "---",
      "Sent from the TabNest website contact form.",
    ]
      .filter((line, index, all) => !(line === "" && all[index - 1] === ""))
      .join("\n");

    const link = `mailto:${mailto}?subject=${encodeURIComponent(
      `[TabNest] ${subject}`,
    )}&body=${encodeURIComponent(body)}`;

    if (status) {
      status.innerHTML = "";
      const text = document.createElement("p");
      text.textContent =
        "Your email app should open with the message ready to send. Nothing has been sent yet — press send in your email app to deliver it.";
      const fallback = document.createElement("p");
      fallback.className = "small";
      const anchor = document.createElement("a");
      anchor.href = link;
      anchor.textContent = "Email app did not open? Click here.";
      fallback.append(anchor);
      status.append(text, fallback);
    }

    window.location.href = link;
  });

  // Clear an error as soon as the field becomes valid on blur.
  form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea").forEach(
    (input) => {
      input.addEventListener("blur", () => {
        if (input.getAttribute("aria-invalid") === "true") validate();
      });
    },
  );
}

/* ------------------------------------------------------------- boot */
function init(): void {
  initTheme();
  initNav();
  initReveal();
  initFaqSearch();
  initCopy();
  initContactForm();

  document.querySelectorAll<HTMLElement>("[data-current-year]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init, { once: true });
} else {
  init();
}

export {};
