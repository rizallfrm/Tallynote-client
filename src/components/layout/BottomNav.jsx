import { Link, useLocation } from "react-router-dom";
import { motion } from "motion/react";
import { NAV, isActivePath } from "../../config/nav";

export default function BottomNav() {
  const { pathname } = useLocation();
  return (
    <nav aria-label="Menu utama"
      className="no-print fixed inset-x-0 bottom-0 z-20 flex border-t border-sand bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
      {NAV.map((item) => {
        const active = isActivePath(item, pathname);
        return (
          <Link key={item.to} to={item.to} aria-current={active ? "page" : undefined}
            className={`relative flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium transition-colors ${
              active ? "text-primary-700" : "text-stone-400"}`}>
            {active && (
              <motion.span layoutId="nav-bottom" className="absolute inset-x-4 top-0 h-0.5 rounded-b bg-primary-600"
                transition={{ type: "spring", stiffness: 500, damping: 40 }} />
            )}
            <item.icon size={20} /> {item.label}
          </Link>
        );
      })}
    </nav>
  );
}