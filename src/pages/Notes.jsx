import { useCallback, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Check, Flag, ListPlus, Lightbulb, Mail, MessageCircle, Moon, Pencil, Pin, Plus, Quote, Scale, Search, Trash2,
} from "lucide-react";
import api from "../api/axios";
import VoiceButton from "../components/activity/VoiceButton";
import ConfirmDialog from "../components/common/ConfirmDialog";
import EmptyState from "../components/common/EmptyState";
import PageHeader from "../components/common/PageHeader";
import { useToast } from "../context/ToastContext";
import { dtShort } from "../utils/together";
import { errMsg, formatDate, fromLocalInput, toLocalInput, today } from "../utils/format";

const KINDS = {
  idea: { label: "Ide", icon: Lightbulb, ph: "Aku kepikiran..." },
  thought: { label: "Pikiran", icon: MessageCircle, ph: "Apa yang ada di kepalamu sekarang?" },
  quote: { label: "Kutipan", icon: Quote, ph: "Tulis kutipannya" },
  dream: { label: "Mimpi", icon: Moon, ph: "Ceritakan mimpimu selagi masih ingat" },
  decision: { label: "Keputusan", icon: Scale, ph: "Alasan dan pertimbanganmu" },
  letter: { label: "Surat", icon: Mail, ph: "Tulis untuk dirimu di masa depan" },
  bucket: { label: "Bucket list", icon: Flag, ph: "Catatan (opsional)" },
};
const TITLE_LABEL = { decision: "Keputusan yang kamu ambil", bucket: "Yang ingin kamu lakukan", letter: "Judul surat" };
const MOOD = { senang: "😊 Senang", biasa: "😐 Biasa", aneh: "🌀 Aneh", seram: "😨 Seram" };
const inMonths = (n) => { const d = new Date(); d.setMonth(d.getMonth() + n); return d.toLocaleDateString("en-CA"); };

function NoteForm({ kind: fixedKind, note, projects, busy, onSave, onCancel }) {
  const init = note
    ? {
        kind: note.kind, title: note.title || "", body: note.body || "", note_date: note.note_date, meta: note.meta || {},
        project_id: note.project_id ? String(note.project_id) : "",
        remind_at: !note.remind_at ? "" : note.kind === "letter" ? toLocalInput(note.remind_at) : toLocalInput(note.remind_at).slice(0, 10),
      }
    : { kind: fixedKind || "idea", title: "", body: "", note_date: today(), meta: {}, project_id: "", remind_at: "" };
  const [f, setF] = useState(init);
  const k = f.kind;
  const setMeta = (key, v) => setF((p) => ({ ...p, meta: { ...p.meta, [key]: v } }));

  const submit = (e) => {
    e.preventDefault();
    const remind_at =
      k === "letter" ? fromLocalInput(f.remind_at)
      : k === "decision" && f.remind_at ? new Date(`${f.remind_at}T09:00:00`).toISOString() : null;
    onSave({
      kind: k, title: f.title, body: f.body, note_date: f.note_date, meta: f.meta, remind_at,
      project_id: f.project_id ? Number(f.project_id) : null,
    });
  };

  return (
    <form onSubmit={submit} className="card animate-fade-up space-y-4">
      {!note && !fixedKind && (
        <div className="chip-row">
          {Object.entries(KINDS).map(([key, v]) => (
            <button type="button" key={key} className={`chip ${k === key ? "chip-active" : ""}`}
              onClick={() => setF({ ...f, kind: key, meta: {}, remind_at: "" })}>{v.label}</button>
          ))}
        </div>
      )}

      {(k !== "quote" && k !== "thought") && (
        <div>
          <label className="label">{TITLE_LABEL[k] || "Judul"} {!TITLE_LABEL[k] && <span className="text-stone-400">(opsional)</span>}</label>
          <input className="input" maxLength={200} required={!!TITLE_LABEL[k]} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
        </div>
      )}

      <div>
        <div className="mb-1 flex items-center justify-between">
          <label className="label !mb-0">{k === "decision" ? "Alasan dan pertimbangan" : k === "letter" ? "Isi surat" : k === "bucket" ? "Catatan" : "Isi"}</label>
          <VoiceButton onText={(t) => setF((p) => ({ ...p, body: p.body + (p.body && !/\s$/.test(p.body) ? " " : "") + t }))} />
        </div>
        <textarea className="input min-h-28" required={k !== "bucket"} maxLength={10000} placeholder={KINDS[k].ph}
          value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} />
      </div>

      {k === "quote" && (
        <div className="grid gap-3 sm:grid-cols-2">
          <input className="input" placeholder="Penulis (opsional)" value={f.meta.author || ""} onChange={(e) => setMeta("author", e.target.value)} />
          <input className="input" placeholder="Sumber (opsional)" value={f.meta.source || ""} onChange={(e) => setMeta("source", e.target.value)} />
        </div>
      )}

      {k === "dream" && (
        <div className="grid gap-3 sm:grid-cols-2">
          <input type="date" className="input" value={f.note_date} onChange={(e) => setF({ ...f, note_date: e.target.value })} />
          <select className="input" value={f.meta.mood || ""} onChange={(e) => setMeta("mood", e.target.value)}>
            <option value="">Perasaan (opsional)</option>
            {Object.entries(MOOD).map(([key, l]) => <option key={key} value={key}>{l}</option>)}
          </select>
        </div>
      )}

      {k === "decision" && (
        <div className="space-y-3">
          <textarea className="input min-h-16" placeholder="Pilihan lain yang dipertimbangkan (opsional)" value={f.meta.options || ""} onChange={(e) => setMeta("options", e.target.value)} />
          <textarea className="input min-h-16" placeholder="Hasil yang kamu harapkan (opsional)" value={f.meta.expected || ""} onChange={(e) => setMeta("expected", e.target.value)} />
          <div>
            <label className="label">Tinjau ulang pada <span className="text-stone-400">(kamu diingatkan di tanggal ini)</span></label>
            <div className="flex flex-wrap items-center gap-2">
              <input type="date" className="input !w-auto" value={f.remind_at} onChange={(e) => setF({ ...f, remind_at: e.target.value })} />
              {[1, 3, 6].map((n) => <button type="button" key={n} className="chip" onClick={() => setF({ ...f, remind_at: inMonths(n) })}>+{n} bulan</button>)}
            </div>
          </div>
          {note && (
            <>
              <textarea className="input min-h-16" placeholder="Hasil sebenarnya (diisi saat meninjau)" value={f.meta.outcome || ""} onChange={(e) => setMeta("outcome", e.target.value)} />
              <select className="input" value={f.meta.rating || ""} onChange={(e) => setMeta("rating", e.target.value)}>
                <option value="">Seberapa baik keputusan ini? (opsional)</option>
                {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{"★".repeat(n)}</option>)}
              </select>
            </>
          )}
        </div>
      )}

      {k === "letter" && (
        <div>
          <label className="label">Dikirim ke emailmu pada</label>
          <div className="flex flex-wrap items-center gap-2">
            <input type="datetime-local" className="input !w-auto" required value={f.remind_at} onChange={(e) => setF({ ...f, remind_at: e.target.value })} />
            {[[1, "+1 bulan"], [6, "+6 bulan"], [12, "+1 tahun"]].map(([n, l]) => (
              <button type="button" key={n} className="chip" onClick={() => setF({ ...f, remind_at: `${inMonths(n)}T09:00` })}>{l}</button>
            ))}
          </div>
        </div>
      )}

      {k === "bucket" && (
        <input type="number" className="input" min={2000} max={2100} placeholder="Target tahun (opsional)"
          value={f.meta.target_year || ""} onChange={(e) => setMeta("target_year", e.target.value)} />
      )}

      {projects.length > 0 && !["letter", "quote", "dream"].includes(k) && (
        <select className="input" value={f.project_id} onChange={(e) => setF({ ...f, project_id: e.target.value })}>
          <option value="">Tanpa proyek</option>
          {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      )}

      <div className="flex gap-2">
        <button className="btn" disabled={busy}>{busy ? "Menyimpan..." : "Simpan"}</button>
        <button type="button" className="btn-ghost" onClick={onCancel}>Batal</button>
      </div>
    </form>
  );
}

function NoteCard({ n, onPin, onEdit, onDelete, onDone, onConvert }) {
  const K = KINDS[n.kind];
  const m = n.meta || {};
  const letter = n.kind === "letter";
  const canConvert = ["idea", "thought", "bucket"].includes(n.kind) && n.status !== "done";
  const done = n.status === "done";

  return (
    <div className={`card animate-fade-up space-y-2 ${done && n.kind !== "decision" ? "opacity-70" : ""}`}>
      <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
        <span className="inline-flex items-center gap-1 rounded-full bg-primary-100 px-2.5 py-0.5 font-medium text-primary-800"><K.icon size={12} /> {K.label}</span>
        {n.kind === "dream" && m.mood && <span>{MOOD[m.mood]}</span>}
        {n.kind !== "letter" && <span>{formatDate(n.note_date)}</span>}
        {letter && <span className={`rounded-full px-2.5 py-0.5 font-medium ${n.status === "sent" ? "bg-primary-100 text-primary-800" : n.status === "failed" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"}`}>
          {n.status === "sent" ? `Terkirim ${dtShort(m.sent_at || n.remind_at)}` : n.status === "failed" ? "Gagal terkirim" : `Dikirim ${dtShort(n.remind_at)}`}
        </span>}
        {n.kind === "decision" && n.remind_at && <span>Tinjau {dtShort(n.remind_at)}</span>}
        {n.kind === "bucket" && m.target_year && <span>Target {m.target_year}</span>}
        {n.is_pinned && <Pin size={12} className="text-amber-500" />}
      </div>

      {n.kind === "quote" ? (
        <blockquote className="border-l-4 border-primary-300 pl-3 text-sm italic text-stone-700">
          “{n.body}”
          {(m.author || m.source) && <footer className="mt-1 text-xs not-italic text-stone-500">— {[m.author, m.source].filter(Boolean).join(", ")}</footer>}
        </blockquote>
      ) : (
        <>
          {n.title && <h3 className={`break-words font-semibold ${n.kind === "bucket" && done ? "line-through" : ""}`}>{n.title}</h3>}
          {n.body && <p className="line-clamp-4 whitespace-pre-line text-sm text-stone-600">{n.body}</p>}
        </>
      )}
      {n.kind === "decision" && m.outcome && (
        <p className="rounded-lg bg-primary-50 px-3 py-2 text-sm"><b>Hasil:</b> {m.outcome} {m.rating ? `· ${"★".repeat(m.rating)}` : ""}</p>
      )}

      <div className="flex flex-wrap items-center gap-1 border-t border-sand pt-2">
        {canConvert && <button className="btn !px-3 !py-1.5 text-sm" onClick={() => onConvert(n)}><ListPlus size={14} /> Jadikan tugas</button>}
        {["idea", "bucket", "decision"].includes(n.kind) && (
          <button className="btn-ghost !px-3 !py-1.5 text-sm" onClick={() => onDone(n)}>
            <Check size={14} /> {n.kind === "decision" ? (done ? "Belum ditinjau" : "Sudah ditinjau") : done ? "Buka lagi" : "Selesai"}
          </button>
        )}
        <div className="ml-auto flex gap-1">
          {!letter && <button className="btn-ghost !p-2" aria-label="Sematkan" onClick={() => onPin(n)}><Pin size={15} className={n.is_pinned ? "fill-amber-400 text-amber-500" : ""} /></button>}
          {!(letter && ["sending", "sent"].includes(n.status)) && <button className="btn-ghost !p-2" aria-label="Edit" onClick={() => onEdit(n)}><Pencil size={15} /></button>}
          <button className="btn-danger !p-2" aria-label="Hapus" onClick={() => onDelete(n)}><Trash2 size={15} /></button>
        </div>
      </div>
    </div>
  );
}

export default function Notes() {
  const toast = useToast();
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const kind = KINDS[sp.get("kind")] ? sp.get("kind") : "";
  const [q, setQ] = useState("");
  const [items, setItems] = useState(null);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [form, setForm] = useState(null); // { note? }
  const [projects, setProjects] = useState([]);
  const [del, setDel] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { api.get("/projects").then((r) => setProjects(r.data)).catch(() => {}); }, []);

  const load = useCallback(async (p = 1) => {
    const { data } = await api.get("/notes", { params: { kind: kind || undefined, q: q.trim() || undefined, page: p } });
    setItems((cur) => (p === 1 ? data.items : [...(cur || []), ...data.items]));
    setPage(data.page); setPages(data.pages);
  }, [kind, q]);

  useEffect(() => {
    const id = setTimeout(() => load(1).catch((e) => { toast.error(errMsg(e)); setItems([]); }), q ? 350 : 0);
    return () => clearTimeout(id);
  }, [load, toast, q]);

  const save = async (payload) => {
    setBusy(true);
    try {
      if (form.note) await api.put(`/notes/${form.note.id}`, payload);
      else await api.post("/notes", payload);
      toast.success("Catatan disimpan");
      setForm(null);
      await load(1);
    } catch (e) { toast.error(errMsg(e)); }
    finally { setBusy(false); }
  };
  const patch = async (n, body) => { try { await api.put(`/notes/${n.id}`, body); await load(1); } catch (e) { toast.error(errMsg(e)); } };
  const convert = async (n) => {
    try {
      const { data } = await api.post(`/notes/${n.id}/convert`, {});
      toast.success("Dijadikan tugas");
      nav(`/activities/${data.activity_id}`);
    } catch (e) { toast.error(errMsg(e)); }
  };
  const remove = async () => {
    try { await api.delete(`/notes/${del.id}`); toast.success("Catatan dihapus"); await load(1); }
    catch (e) { toast.error(errMsg(e)); }
    finally { setDel(null); }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <PageHeader title="Catatan" subtitle="Ide, pikiran, kutipan, mimpi, keputusan, surat untuk masa depan, dan bucket list."
        actions={!form && <button className="btn" onClick={() => setForm({})}><Plus size={16} /> Tulis</button>} />

      <div className="chip-row">
        <button className={`chip ${!kind ? "chip-active" : ""}`} onClick={() => setSp({})}>Semua</button>
        {Object.entries(KINDS).map(([k, v]) => (
          <button key={k} className={`chip ${kind === k ? "chip-active" : ""}`} onClick={() => setSp({ kind: k })}>{v.label}</button>
        ))}
      </div>

      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
        <input className="input !pl-9" placeholder="Cari catatan..." value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {form && <NoteForm key={form.note?.id || "new"} kind={kind} note={form.note} projects={projects} busy={busy} onSave={save} onCancel={() => setForm(null)} />}

      {!items ? <div className="skeleton h-28" /> : items.length === 0 ? (
        <EmptyState icon={kind ? KINDS[kind].icon : Lightbulb} title="Belum ada catatan"
          description="Tangkap ide sebelum hilang, atau tulis surat untuk dirimu di masa depan."
          action={!form && <button className="btn" onClick={() => setForm({})}>Tulis catatan pertama</button>} />
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <NoteCard key={n.id} n={n} onPin={(x) => patch(x, { is_pinned: !x.is_pinned })}
              onEdit={(x) => { setForm({ note: x }); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              onDelete={setDel} onConvert={convert}
              onDone={(x) => patch(x, { status: x.status === "done" ? "open" : "done" })} />
          ))}
          {page < pages && <button className="btn-ghost mx-auto" onClick={() => load(page + 1)}>Muat lebih banyak</button>}
        </div>
      )}

      <ConfirmDialog open={!!del} danger title="Hapus catatan ini?"
        message={del?.kind === "letter" && del?.status === "open" ? "Surat ini belum terkirim dan tidak akan dikirim jika dihapus." : "Catatan akan dihapus permanen."}
        confirmLabel="Hapus" onConfirm={remove} onCancel={() => setDel(null)} />
    </div>
  );
}