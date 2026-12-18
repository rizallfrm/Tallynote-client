import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, ListChecks, Search, SearchX, SlidersHorizontal } from "lucide-react";
import api from "../api/axios";
import { useActivity } from "../context/ActivityContext";
import ActivityCard from "../components/activity/ActivityCard";
import EmptyState from "../components/common/EmptyState";
import { Item, Stagger } from "../components/motion/Reveal";
import { STATUS } from "../utils/format";
import { EASE } from "../lib/motion";

const empty = { status: "", category_id: "", source: "", tag: "", start: "", end: "", favorite: "", sort: "desc" };

export default function ActivityList() {
  const { activities, pagination, categories, fetchActivities } = useActivity();
  const [sp] = useSearchParams();
  const [f, setF] = useState({ ...empty, tag: sp.get("tag") || "" });
  const [q, setQ] = useState("");
  const [dq, setDq] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(!!sp.get("tag"));
  const [loading, setLoading] = useState(true);
  const [tags, setTags] = useState([]);

  useEffect(() => { api.get("/tags").then((r) => setTags(r.data)).catch(() => {}); }, []);

  useEffect(() => {
    const id = setTimeout(() => { setDq(q); setPage(1); }, 400);
    return () => clearTimeout(id);
  }, [q]);

  useEffect(() => {
    const params = { page, limit: 10, sort: f.sort };
    if (dq.trim()) params.q = dq.trim();
    ["status", "category_id", "source", "tag", "start", "end", "favorite"].forEach((k) => { if (f[k]) params[k] = f[k]; });
    setLoading(true);
    fetchActivities(params).finally(() => setLoading(false));
  }, [f, dq, page, fetchActivities]);

  const change = (patch) => { setF((p) => ({ ...p, ...patch })); setPage(1); };
  const count = ["status", "category_id", "source", "tag", "start", "end", "favorite"].filter((k) => f[k]).length + (f.sort === "asc" ? 1 : 0);
  const filtered = count > 0 || dq.trim();
  const reset = () => { setF(empty); setQ(""); setDq(""); setPage(1); };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input className="input !pl-10" placeholder="Cari judul, cerita, pembelajaran, kendala..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)}
          className={`btn-ghost relative ${open ? "!bg-primary-50" : ""}`}>
          <SlidersHorizontal size={16} /> <span className="hidden sm:inline">Filter</span>
          {count > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-primary-600 px-1.5 text-[10px] font-semibold text-white">{count}</span>}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div className="overflow-hidden" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22, ease: EASE }}>
            <div className="card grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <select className="input" aria-label="Status" value={f.status} onChange={(e) => change({ status: e.target.value })}>
                <option value="">Semua status</option>
                {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
              <select className="input" aria-label="Kategori" value={f.category_id} onChange={(e) => change({ category_id: e.target.value })}>
                <option value="">Semua kategori</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <select className="input" aria-label="Sumber" value={f.source} onChange={(e) => change({ source: e.target.value })}>
                <option value="">Semua sumber</option>
                <option value="personal">Pribadi</option>
                <option value="together">Together</option>
              </select>
              <select className="input" aria-label="Tag" value={f.tag} onChange={(e) => change({ tag: e.target.value })}>
                <option value="">Semua tag</option>
                {tags.map((t) => <option key={t.id} value={t.name}>#{t.name} ({t.count})</option>)}
              </select>
              <input type="date" className="input" aria-label="Dari tanggal" value={f.start} onChange={(e) => change({ start: e.target.value })} />
              <input type="date" className="input" aria-label="Sampai tanggal" value={f.end} onChange={(e) => change({ end: e.target.value })} />
              <select className="input" aria-label="Urutan" value={f.sort} onChange={(e) => change({ sort: e.target.value })}>
                <option value="desc">Terbaru dulu</option>
                <option value="asc">Terlama dulu</option>
              </select>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" className="h-4 w-4 accent-[rgb(106,120,80)]" checked={!!f.favorite}
                  onChange={(e) => change({ favorite: e.target.checked ? "1" : "" })} /> Hanya favorit
              </label>
              {filtered && <button type="button" className="text-left text-sm text-primary-700 underline" onClick={reset}>Reset semua</button>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <p className="text-sm text-stone-500">{pagination.total} aktivitas</p>

      {loading ? (
        <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="skeleton h-20" />)}</div>
      ) : activities.length === 0 ? (
        <EmptyState icon={filtered ? SearchX : ListChecks}
          title={filtered ? "Tidak ada hasil" : "Belum ada aktivitas"}
          description={filtered ? "Coba ubah kata kunci atau reset filter." : "Mulai catat aktivitas pertamamu."}
          action={!filtered && <Link to="/activities/new" className="btn">Catat aktivitas</Link>} />
      ) : (
        <Stagger key={page} className="space-y-2" gap={0.04}>
          {activities.map((a) => <Item key={a.id}><ActivityCard activity={a} /></Item>)}
        </Stagger>
      )}

      {pagination.pages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button className="icon-btn" aria-label="Sebelumnya" disabled={page <= 1} onClick={() => setPage(page - 1)}><ChevronLeft size={18} /></button>
          <span className="text-sm text-stone-500">{pagination.page} / {pagination.pages}</span>
          <button className="icon-btn" aria-label="Berikutnya" disabled={page >= pagination.pages} onClick={() => setPage(page + 1)}><ChevronRight size={18} /></button>
        </div>
      )}
    </div>
  );
}