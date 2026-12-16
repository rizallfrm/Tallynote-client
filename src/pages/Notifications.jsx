import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, CheckCheck } from "lucide-react";
import api from "../api/axios";
import EmptyState from "../components/common/EmptyState";
import PageHeader from "../components/common/PageHeader";
import { dtShort } from "../utils/together";

export default function Notifications() {
  const nav = useNavigate();
  const [items, setItems] = useState(null);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const load = useCallback(async (p = 1) => {
    const { data } = await api.get("/app-notifications", { params: { page: p } });
    setItems((cur) => (p === 1 ? data.items : [...(cur || []), ...data.items]));
    setPage(data.page); setPages(data.pages);
  }, []);
  useEffect(() => { load(1).catch(() => setItems([])); }, [load]);

  const open = async (n) => {
    if (!n.read_at) {
      await api.post(`/app-notifications/${n.id}/read`).catch(() => {});
      window.dispatchEvent(new Event("notifications-changed"));
    }
    if (n.link) nav(n.link);
    else setItems((cur) => cur.map((x) => (x.id === n.id ? { ...x, read_at: new Date().toISOString() } : x)));
  };
  const readAll = async () => {
    await api.post("/app-notifications/read-all");
    window.dispatchEvent(new Event("notifications-changed"));
    load(1);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <PageHeader title="Notifikasi" subtitle="Tersimpan di aplikasi, termasuk saat WhatsApp tidak aktif."
        actions={<button className="btn-ghost" onClick={readAll}><CheckCheck size={16} /> Tandai semua dibaca</button>} />
      {!items ? <div className="skeleton h-24" /> : items.length === 0 ? (
        <EmptyState icon={Bell} title="Belum ada notifikasi" description="Pemberitahuan tugas, meeting, surat, dan ringkasan pagi akan muncul di sini." />
      ) : (
        <div className="space-y-2">
          {items.map((n) => (
            <button key={n.id} onClick={() => open(n)}
              className={`card block w-full text-left transition hover:border-primary-300 ${n.read_at ? "opacity-70" : "border-primary-300 bg-primary-50"}`}>
              <div className="flex items-start gap-2">
                {!n.read_at && <i className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-red-600" />}
                <div className="min-w-0 flex-1">
                  <div className="break-words text-sm font-semibold">{n.title}</div>
                  {n.body && <p className="mt-0.5 line-clamp-3 text-sm text-stone-600">{n.body}</p>}
                  <p className="mt-1 text-xs text-stone-400">{dtShort(n.created_at)}</p>
                </div>
              </div>
            </button>
          ))}
          {page < pages && <button className="btn-ghost mx-auto" onClick={() => load(page + 1)}>Muat lebih banyak</button>}
        </div>
      )}
    </div>
  );
}