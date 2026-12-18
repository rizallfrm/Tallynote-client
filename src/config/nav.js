import { BarChart3, Home, ListChecks, StickyNote, Users } from "lucide-react";

export const NAV = [
  { to: "/", label: "Beranda", icon: Home, match: [] },
  { to: "/activities", label: "Aktivitas", icon: ListChecks, match: ["/activities", "/projects"] },
  { to: "/notes", label: "Catatan", icon: StickyNote, match: ["/notes"] },
  { to: "/insight", label: "Insight", icon: BarChart3, match: ["/insight"] },
  { to: "/together", label: "Together", icon: Users, match: ["/together"] },
];

export const isActivePath = (item, pathname) =>
  item.to === "/"
    ? pathname === "/"
    : item.match.some((m) => pathname === m || pathname.startsWith(`${m}/`));

// halaman yang dulu menu tersendiri, kini tab
export const TABS = {
  activities: [
    { to: "/activities", label: "Riwayat", end: true },
    { to: "/activities/calendar", label: "Kalender" },
    { to: "/activities/projects", label: "Proyek" },
  ],
  notes: [
    { to: "/notes", label: "Catatan", end: true },
    { to: "/notes/memory", label: "Memory Lane" },
  ],
  insight: [
    { to: "/insight", label: "Rekap", end: true },
    { to: "/insight/targets", label: "Target" },
    { to: "/insight/ask", label: "Tanya AI" },
  ],
};

const tabHit = (t, pathname) => (t.end ? pathname === t.to : pathname === t.to || pathname.startsWith(`${t.to}/`));

export const activeTab = (tabs, pathname) =>
  [...tabs].sort((a, b) => b.to.length - a.to.length).find((t) => tabHit(t, pathname))?.to ?? tabs[0].to;

// halaman satu hub berbagi key supaya hanya isinya yang bertransisi, bukan seluruh halaman
export const pageKey = (pathname) => {
  for (const [id, tabs] of Object.entries(TABS)) if (tabs.some((t) => tabHit(t, pathname))) return id;
  return pathname;
};

// alamat lama tetap berfungsi
export const LEGACY = [
  ["/calendar", "/activities/calendar"],
  ["/recap", "/insight"],
  ["/targets", "/insight/targets"],
  ["/ask", "/insight/ask"],
  ["/memory", "/notes/memory"],
  ["/projects", "/activities/projects"],
];