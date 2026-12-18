import { Link, useLocation } from "react-router-dom";
import { motion } from "motion/react";
import { Plus, Search } from "lucide-react";
import Logo from "../common/Logo";
import AccountMenu from "./AccountMenu";
import BellLink from "./BellLink";
import { NAV, isActivePath } from "../../config/nav";

export default function Sidebar() {
  const { pathname } = useLocation();

  return (
    <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-sand bg-white lg:flex">
      <div className="flex items-center justify-between px-5 pb-3 pt-6">
        <Link to="/" aria-label="Beranda"><Logo size="sidebar" /></Link>
        <BellLink />
      </div>

      <div className="space-y-2 px-4">
        <Link to="/activities/new" className="btn w-full"><Plus size={16} /> Catat aktivitas</Link>
        <button type="button" onClick={() => window.dispatchEvent(new Event("open-palette"))}
          className="flex w-full items-center gap-2 rounded-xl border border-stone-200 px-3 py-2 text-sm text-stone-400 transition hover:bg-stone-50">
          <Search size={15} /> Cari
          <kbd className="ml-auto rounded bg-stone-100 px-1.5 text-xs">Ctrl K</kbd>
        </button>
      </div>

      <nav className="mt-4 flex-1 space-y-1 px-3" aria-label="Menu utama">
        {NAV.map((item) => {
          const active = isActivePath(item, pathname);
          return (
            <Link key={item.to} to={item.to} aria-current={active ? "page" : undefined}
              className={`relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                active ? "font-medium text-primary-900" : "text-stone-600 hover:bg-stone-50"}`}>
              {active && (
                <motion.span layoutId="nav-side" className="absolute inset-0 rounded-xl bg-primary-100"
                  transition={{ type: "spring", stiffness: 500, damping: 40 }} />
              )}
              <item.icon size={18} className="relative" />
              <span className="relative">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-sand p-3"><AccountMenu variant="side" /></div>
    </aside>
  );
}