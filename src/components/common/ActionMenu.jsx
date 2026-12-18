import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { MoreHorizontal } from "lucide-react";
import { pop } from "../../lib/motion";

export default function ActionMenu({ items, label = "Aksi lainnya" }) {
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

  return (
    <div ref={ref} className="relative shrink-0">
      <button type="button" className="icon-btn" aria-label={label} aria-haspopup="menu" aria-expanded={open}
        onClick={() => setOpen((o) => !o)}>
        <MoreHorizontal size={18} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div role="menu" {...pop}
            className="absolute right-0 z-30 mt-1 min-w-52 origin-top-right rounded-xl border border-sand bg-white p-1 shadow-lg">
            {items.filter(Boolean).map((it) => (
              <button key={it.label} role="menuitem" type="button" disabled={it.disabled}
                onClick={() => { setOpen(false); it.onClick(); }}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition disabled:opacity-50 ${
                  it.danger ? "text-red-600 hover:bg-red-50" : "hover:bg-stone-50"}`}>
                {it.icon && <it.icon size={15} />} {it.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}