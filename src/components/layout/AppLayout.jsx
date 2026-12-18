import { useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { Plus, Search } from "lucide-react";
import Sidebar from "./Sidebar";
import BottomNav from "./BottomNav";
import AccountMenu from "./AccountMenu";
import BellLink from "./BellLink";
import Logo from "../common/Logo";
import CommandPalette from "../common/CommandPalette";
import { pageKey } from "../../config/nav";
import { EASE } from "../../lib/motion";

// pintasan: tekan G lalu huruf
const GO = { h: "/", a: "/activities", k: "/activities/calendar", c: "/notes", i: "/insight", t: "/together" };

export default function AppLayout() {
  const { pathname } = useLocation();
  const nav = useNavigate();
  const [palette, setPalette] = useState(false);

  useEffect(() => {
    let g = false, timer;
    const onKey = (e) => {
      const t = e.target;
      const typing = t.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(t.tagName);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette((o) => !o); return; }
      if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
      if (g) { g = false; clearTimeout(timer); if (GO[e.key]) nav(GO[e.key]); return; }
      if (e.key === "/") { e.preventDefault(); setPalette(true); }
      else if (e.key === "n") nav("/activities/new");
      else if (e.key === "g") { g = true; timer = setTimeout(() => (g = false), 1200); }
    };
    const open = () => setPalette(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-palette", open);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("open-palette", open);
      clearTimeout(timer);
    };
  }, [nav]);

  return (
    <div className="app-shell min-h-screen lg:pl-60">
      <Sidebar />

      <header className="no-print sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-sand bg-cream/90 px-4 py-2 backdrop-blur lg:hidden">
        <Link to="/" aria-label="Beranda"><Logo size="mobile" /></Link>
        <div className="flex items-center gap-1">
          <button type="button" className="icon-btn" aria-label="Cari" onClick={() => setPalette(true)}><Search size={18} /></button>
          <BellLink />
          <AccountMenu variant="top" />
        </div>
      </header>

      <motion.main
        key={pageKey(pathname)}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: EASE }}
        className="mx-auto w-full max-w-6xl px-4 pb-28 pt-5 sm:px-6 sm:pt-6 lg:px-8 lg:pb-12 lg:pt-8"
      >
        <Outlet />
      </motion.main>

      <BottomNav />
      <CommandPalette open={palette} onClose={() => setPalette(false)} />

      {pathname !== "/activities/new" && (
        <Link to="/activities/new" aria-label="Catat aktivitas"
          className="no-print fixed bottom-20 right-4 z-20 flex h-14 w-14 items-center justify-center rounded-full bg-primary-600 text-white shadow-lg transition hover:bg-primary-700 active:scale-95 lg:hidden">
          <Plus size={26} />
        </Link>
      )}
    </div>
  );
}