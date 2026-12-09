/**
 * Public roadmap. Reflects the project's own four-phase plan; statuses are
 * honest about what is shipped versus planned.
 */

export type PhaseStatus = "shipped" | "planned" | "future";

export interface RoadmapItem {
  label: string;
  done?: boolean;
}

export interface Phase {
  id: string;
  number: number;
  title: string;
  summary: string;
  status: PhaseStatus;
  items: RoadmapItem[];
}

export const PHASES: Phase[] = [
  {
    id: "phase-1",
    number: 1,
    title: "Core tab management",
    summary:
      "Everything you need to see, search and tidy your tabs — plus the sessions and safety features that keep you from losing them.",
    status: "shipped",
    items: [
      { label: "Searchable list of all open tabs", done: true },
      { label: "Close, pin, mute, duplicate and move tabs", done: true },
      { label: "Duplicate detection and one-click cleanup", done: true },
      { label: "Named sessions with export and import", done: true },
      { label: "Save all & close, with a pre-close backup", done: true },
      { label: "Recently closed tabs and previous-session restore", done: true },
      { label: "Tab-count badge", done: true },
      { label: "Dark, light and system themes", done: true },
      { label: "English and Bangla interface", done: true },
      { label: "Keyboard shortcuts", done: true },
    ],
  },
  {
    id: "phase-2",
    number: 2,
    title: "Groups, bookmarks and advanced organisation",
    summary:
      "Turn a flat list of tabs into structure: groups you can collapse, bookmarks you can keep, and sessions you can edit.",
    status: "planned",
    items: [
      { label: "Tab groups with names, colours and collapsing" },
      { label: "Save a tab or session to Firefox bookmarks" },
      { label: "Rename, merge and selectively restore sessions" },
      { label: "Sorting and filtering by domain and recency" },
      { label: "Bulk selection for tab actions" },
    ],
  },
  {
    id: "phase-3",
    number: 3,
    title: "Suspension, reading list and focus",
    summary:
      "Make room for deep work: put tabs to sleep, keep a reading list, take notes and reminders, and block distractions.",
    status: "future",
    items: [
      { label: "Tab suspension to free memory" },
      { label: "Reading list for pages to come back to" },
      { label: "Per-tab notes" },
      { label: "Reminders to return to a tab" },
      { label: "Focus mode with blocklists" },
    ],
  },
  {
    id: "phase-4",
    number: 4,
    title: "Dashboard, side panel and advanced settings",
    summary:
      "A wider view of your browsing: a full dashboard, a Firefox side panel, and settings for fine-grained control.",
    status: "future",
    items: [
      { label: "Full-page dashboard" },
      { label: "Side panel integration" },
      { label: "Advanced settings and data controls" },
      { label: "Session statistics and insights" },
      { label: "Improved accessibility options" },
    ],
  },
];

export const STATUS_LABEL: Record<PhaseStatus, string> = {
  shipped: "Shipped",
  planned: "Planned",
  future: "Future",
};
