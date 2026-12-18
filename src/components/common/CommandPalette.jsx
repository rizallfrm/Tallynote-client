import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { CornerDownLeft, Search } from "lucide-react";
import api from "../../api/axios";
import useLockScroll from "../../hooks/useLockScroll";
import { formatDate } from "../../utils/format";
import { EASE } from "../../lib/motion";

const PAGES = [
  ["Catat aktivitas baru", "/activities/new", "N"],
  ["Beranda", "/", "G H"],
  ["Riwayat aktivitas", "/activities", "G A"],
  ["Kalender", "/activities/calendar", "G K"],
  ["Proyek", "/activities/projects", ""],
  ["Catatan", "/notes", "G C"],
  ["Memory Lane", "/notes/memory", ""],
  ["Rekap", "/insight", "G I"],
  ["Target mingguan", "/insight/targets", ""],
  ["Tanya AI", "/insight/ask", ""],
  ["Together", "/together", "G T"],
  ["Template", "/templates", ""],
  ["Notifikasi", "/notifications", ""],
  ["Akun dan pengaturan", "/settings", ""],
];

export default function CommandPalette({ open, onClose }) {
  const nav = useNavigate();
  const ref = useRef(null);
  const [q, setQ] = useState("");
  const [found, setFound] = useState([]);
  const [idx, setIdx] = useState(0);
  useLockScroll(open);

  useEffect(() => {
    if (open) { setQ(""); setFound([]); setIdx(0); setTimeout(() => ref.current?.focus(), 50); }
  }, [open]);

  useEffect(() => {
    setIdx(0);
    if (!open || q.trim().length < 2) { setFound([]); return; }
    const id = setTimeout(
      () => api.get("/activities", { params: { q: q.trim(), limit: 6 } })
        .then((r) => setFound(r.data.items)).catch(() => setFound([])),
      250
    );
    return () => clearTimeout(id);
  }, [q, open]);

  const items = [
    ...found.map((a) => ({ key: `a${a.id}`, label: a.title, hint: formatDate(a.activity_date), to: `/activities/${a.id}` })),
    ...PAGES.filter(([l]) => !q || l.toLowerCase().includes(q.toLowerCase()))
      .map(([label, to, hint]) => ({ key: to, label, hint, to })),
  ];
  const go = (it) => { onClose(); nav(it.to); };

  const onKey = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => Math.min(i + 1, items.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => Math.max(i - 1, 0)); }
    else if (e.key === "Enter" && items[idx]) go(items[idx]);
    else if (e.key === "Escape") onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-start justify-center bg-stone-900/40 p-4 pt-[12vh] backdrop-blur-sm"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}>
          <motion.div initial={{ opacity: 0, y: -12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18, ease: EASE }}
            className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-xl" onMouseDown={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 border-b border-sand px-4">
              <Search size={18} className="text-stone-400" />
              <input ref={ref} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey}
                placeholder="Cari aktivitas atau buka halaman..." className="w-full bg-transparent py-4 text-sm outline-none" />
            </div>
            <ul data-lenis-prevent className="max-h-80 overflow-y-auto p-2">
              {items.length === 0 && <li className="px-3 py-6 text-center text-sm text-stone-400">Tidak ada hasil</li>}
              {items.map((it, i) => (
                <li key={it.key}>
                  <button onMouseEnter={() => setIdx(i)} onClick={() => go(it)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm ${i === idx ? "bg-primary-100" : ""}`}>
                    <span className="flex-1 truncate">{it.label}</span>
                    <span className="text-xs text-stone-400">{it.hint}</span>
                    {i === idx && <CornerDownLeft size={14} className="text-stone-400" />}
                  </button>
                </li>
              ))}
            </ul>
            <div className="hidden border-t border-sand px-4 py-2 text-xs text-stone-400 sm:block">
              Pintasan: N catat baru · / cari · G lalu H, A, K, C, I, T untuk pindah halaman
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}