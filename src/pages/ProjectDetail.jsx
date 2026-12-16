import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Sparkles, Trash2 } from "lucide-react";
import api from "../api/axios";
import ConfirmDialog from "../components/common/ConfirmDialog";
import CopyButton from "../components/common/CopyButton";
import StatusBadge from "../components/activity/StatusBadge";
import { useToast } from "../context/ToastContext";
import { errMsg, formatDate } from "../utils/format";

export default function ProjectDetail() {
  const { prid } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const [d, setD] = useState(null);
  const [ai, setAi] = useState("");
  const [busy, setBusy] = useState(false);
  const [del, setDel] = useState(false);
  const [edit, setEdit] = useState(null);

  const load = () => api.get(`/projects/${prid}`).then((r) => setD(r.data)).catch(() => nav("/projects", { replace: true }));
  useEffect(() => { load(); }, [prid]); // eslint-disable-line

  const timeline = useMemo(() => {
    if (!d) return [];
    return [
      ...d.activities.map((a) => ({ k: `a${a.id}`, date: a.activity_date, a })),
      ...d.notes.map((n) => ({ k: `n${n.id}`, date: n.note_date, n })),
    ].sort((x, y) => y.date.localeCompare(x.date));
  }, [d]);

  const summarize = async () => {
    setBusy(true);
    try { setAi((await api.post(`/projects/${prid}/summary`, {}, { timeout: 30000 })).data.summary); }
    catch (e) { toast.error(errMsg(e)); }
    finally { setBusy(false); }
  };
  const save = async (e) => {
    e.preventDefault();
    try { await api.put(`/projects/${prid}`, edit); setEdit(null); toast.success("Disimpan"); load(); }
    catch (err) { toast.error(errMsg(err)); }
  };
  const remove = async () => {
    try { await api.delete(`/projects/${prid}`); toast.success("Proyek dihapus"); nav("/projects", { replace: true }); }
    catch (e) { toast.error(errMsg(e)); }
  };

  if (!d) return <div className="skeleton h-40" />;
  const { project: p, stats } = d;
  const pct = stats.total ? Math.round((stats.done / stats.total) * 100) : 0;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Link to="/projects" className="inline-flex items-center gap-1 text-sm text-stone-500 hover:text-stone-800"><ArrowLeft size={16} /> Semua proyek</Link>

      {edit ? (
        <form onSubmit={save} className="card space-y-3">
          <input className="input" required maxLength={120} value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
          <textarea className="input min-h-20" value={edit.description || ""} onChange={(e) => setEdit({ ...edit, description: e.target.value })} />
          <select className="input" value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value })}>
            <option value="active">Berjalan</option><option value="paused">Dijeda</option><option value="done">Selesai</option>
          </select>
          <div className="flex gap-2"><button className="btn">Simpan</button><button type="button" className="btn-ghost" onClick={() => setEdit(null)}>Batal</button></div>
        </form>
      ) : (
        <div className="card space-y-3">
          <h1 className="page-title break-words">{p.name}</h1>
          {p.description && <p className="text-sm text-stone-600">{p.description}</p>}
          <div className="h-2 overflow-hidden rounded-full bg-sand"><div className="h-full rounded-full bg-primary-600" style={{ width: `${pct}%` }} /></div>
          <p className="text-xs text-stone-500">{stats.done} dari {stats.total} aktivitas selesai ({pct}%)</p>
          <div className="flex flex-wrap gap-2">
            <button className="btn-ghost" onClick={() => setEdit({ name: p.name, description: p.description, status: p.status })}>Edit</button>
            <button className="btn-ghost" onClick={summarize} disabled={busy || !stats.total}><Sparkles size={16} /> {busy ? "Menyusun..." : "Ringkasan AI"}</button>
            <button className="btn-danger ml-auto" onClick={() => setDel(true)}><Trash2 size={16} /> Hapus</button>
          </div>
        </div>
      )}

      {ai && (
        <div className="card space-y-2 bg-primary-50">
          <div className="flex items-center gap-2"><h2 className="flex-1 font-semibold">Ringkasan perjalanan</h2><CopyButton text={ai} iconOnly className="btn-ghost !p-1.5" /></div>
          <p className="whitespace-pre-line text-sm leading-relaxed">{ai}</p>
        </div>
      )}

      <section className="space-y-3">
        <h2 className="font-semibold">Lini masa</h2>
        {timeline.length === 0 && <div className="card py-8 text-center text-sm text-stone-500">Belum ada isi. Pilih proyek ini saat mencatat aktivitas.</div>}
        {timeline.map((t) => (
          t.a ? (
            <Link key={t.k} to={`/activities/${t.a.id}`} className="card block transition hover:border-primary-300">
              <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500"><span>{formatDate(t.date)}</span><StatusBadge status={t.a.status} /></div>
              <div className="mt-1 break-words font-medium">{t.a.title}</div>
            </Link>
          ) : (
            <Link key={t.k} to={`/notes?kind=${t.n.kind}`} className="card block transition hover:border-primary-300">
              <div className="text-xs capitalize text-stone-500">{formatDate(t.date)} · {t.n.kind}</div>
              <div className="mt-1 line-clamp-2 text-sm">{t.n.title || t.n.body}</div>
            </Link>
          )
        ))}
      </section>

      <ConfirmDialog open={del} danger title="Hapus proyek?" message="Aktivitas dan catatan tidak ikut terhapus, hanya terlepas dari proyek ini."
        confirmLabel="Hapus" onConfirm={remove} onCancel={() => setDel(false)} />
    </div>
  );
}