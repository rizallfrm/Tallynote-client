import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ChevronUp, LayoutTemplate, LogOut, Moon, Settings, Sun, Tags } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Avatar from "../common/Avatar";
import { pop } from "../../lib/motion";

export default function AccountMenu({ variant = "top" }) {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const close = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, [open]);

  const dark = document.documentElement.classList.contains("dark");
  const toggleTheme = () => {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    try { localStorage.setItem("theme", next ? "dark" : "light"); } catch { /* abaikan */ }
  };
  const go = (to) => nav(to);

  const items = [
    { label: "Akun dan pengaturan", icon: Settings, onClick: () => go("/settings") },
    { label: "Template aktivitas", icon: LayoutTemplate, onClick: () => go("/templates") },
    user?.role === "admin" && { label: "Kelola kategori", icon: Tags, onClick: () => go("/admin/categories") },
    { label: dark ? "Mode terang" : "Mode gelap", icon: dark ? Sun : Moon, onClick: toggleTheme },
    { label: "Keluar", icon: LogOut, danger: true, onClick: () => { logout(); nav("/login"); } },
  ].filter(Boolean);

  const side = variant === "side";

  return (
    <div ref={ref} className="relative">
      <button type="button" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}
        className={side
          ? "flex w-full items-center gap-3 rounded-xl p-2 text-left transition hover:bg-stone-50"
          : "rounded-full transition active:scale-95"}>
        <Avatar user={user} size={side ? 34 : 32} />
        {side && (
          <>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">{user?.name}</span>
              <span className="block truncate text-xs text-stone-500">{user?.email}</span>
            </span>
            <ChevronUp size={16} className={`shrink-0 text-stone-400 transition ${open ? "" : "rotate-180"}`} />
          </>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div role="menu" {...pop}
            className={`absolute z-40 w-60 rounded-xl border border-sand bg-white p-1 shadow-lg ${
              side ? "bottom-full left-0 mb-2 origin-bottom-left" : "right-0 top-full mt-2 origin-top-right"}`}>
            {!side && (
              <div className="border-b border-sand px-3 py-2">
                <div className="truncate text-sm font-medium">{user?.name}</div>
                <div className="truncate text-xs text-stone-500">{user?.email}</div>
              </div>
            )}
            {items.map((it) => (
              <button key={it.label} role="menuitem" type="button"
                onClick={() => { setOpen(false); it.onClick(); }}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition ${
                  it.danger ? "text-red-600 hover:bg-red-50" : "hover:bg-stone-50"}`}>
                <it.icon size={15} /> {it.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}