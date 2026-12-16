import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FolderOpen, Plus } from "lucide-react";
import api from "../api/axios";
import EmptyState from "../components/common/EmptyState";
import PageHeader from "../components/common/PageHeader";
import { useToast } from "../context/ToastContext";
import { errMsg } from "../utils/format";

const ST = { active: "Berjalan", paused: "Dijeda", done: "Selesai" };

export default function Projects() {
  const toast = useToast();
  const [list, setList] = useState(null);
  const [form, setForm] = useState(null);
  const load = () => api.get("/projects").then((r) => setList(r.data)).catch((e) => toast.error(errMsg(e)));
  useEffect(() => { load(); }, []); // eslint-disable-line

  const create = async (e) => {
    e.preventDefault();
    try { await api.post("/projects", form); setForm(null); toast.success("Proyek dibuat"); load(); }
    catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <PageHeader title="Proyek" subtitle="Kelompokkan aktivitas dan catatan menjadi satu perjalanan."
        actions={!form && <button className="btn" onClick={() => setForm({ name: "", description: "" })}><Plus size={16} /> Proyek baru</button>} />
      {form && (
        <form onSubmit={create} className="card animate-fade-up space-y-3">
          <input className="input" required maxLength={120} placeholder="Nama proyek" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <textarea className="input min-h-20" placeholder="Deskripsi (opsional)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="flex gap-2"><button className="btn">Buat</button><button type="button" className="btn-ghost" onClick={() => setForm(null)}>Batal</button></div>
        </form>
      )}
      {!list ? <div className="skeleton h-24" /> : list.length === 0 && !form ? (
        <EmptyState icon={FolderOpen} title="Belum ada proyek" description="Pilih proyek saat mencatat aktivitas, lalu lihat perjalanannya di sini." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {list.map((p) => (
            <Link key={p.id} to={`/projects/${p.id}`} className="card block transition hover:border-primary-300 hover:shadow-md">
              <div className="flex items-start gap-2">
                <h3 className="flex-1 break-words font-semibold">{p.name}</h3>
                <span className="rounded-full bg-sand px-2.5 py-0.5 text-xs">{ST[p.status]}</span>
              </div>
              {p.description && <p className="mt-1 line-clamp-2 text-sm text-stone-600">{p.description}</p>}
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-sand">
                <div className="h-full rounded-full bg-primary-600" style={{ width: `${p.total ? Math.round((p.done / p.total) * 100) : 0}%` }} />
              </div>
              <p className="mt-1 text-xs text-stone-500">{p.done}/{p.total} aktivitas selesai</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}