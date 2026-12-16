import { useEffect, useState } from "react";
import { MoonStar, Sunrise } from "lucide-react";
import api from "../../api/axios";
import { useToast } from "../../context/ToastContext";
import { errMsg } from "../../utils/format";

const hhmm = (v, d) => (v ? String(v).slice(0, 5) : d);

export default function LifePrefsCard() {
  const toast = useToast();
  const [s, setS] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get("/settings").then(({ data }) => setS({
      quiet_enabled: !!data.quiet_enabled, quiet_start: hhmm(data.quiet_start, "22:00"), quiet_end: hhmm(data.quiet_end, "06:00"),
      briefing_enabled: !!data.briefing_enabled, briefing_time: hhmm(data.briefing_time, "07:00"),
    })).catch(() => {});
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try { await api.put("/settings", s); toast.success("Preferensi disimpan"); }
    catch (err) { toast.error(errMsg(err)); }
    finally { setBusy(false); }
  };
  if (!s) return <div className="skeleton h-40" />;
  const set = (k) => (e) => setS({ ...s, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  return (
    <form onSubmit={save} className="card space-y-5">
      <div className="space-y-3">
        <h2 className="flex items-center gap-2 font-semibold"><MoonStar size={18} /> Jam tenang</h2>
        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" className="h-4 w-4 accent-[rgb(106,120,80)]" checked={s.quiet_enabled} onChange={set("quiet_enabled")} />
          Tahan pesan WhatsApp yang tidak mendesak
        </label>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <input type="time" className="input !w-auto" disabled={!s.quiet_enabled} value={s.quiet_start} onChange={set("quiet_start")} />
          sampai
          <input type="time" className="input !w-auto" disabled={!s.quiet_enabled} value={s.quiet_end} onChange={set("quiet_end")} />
        </div>
        <p className="text-xs text-stone-500">
          Tugas baru, pembaruan ruang, dan ringkasan pagi ditunda sampai jam tenang berakhir. Pengingat deadline dan meeting tetap dikirim tepat waktu.
        </p>
      </div>

      <div className="space-y-3 border-t border-sand pt-4">
        <h2 className="flex items-center gap-2 font-semibold"><Sunrise size={18} /> Ringkasan pagi</h2>
        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" className="h-4 w-4 accent-[rgb(106,120,80)]" checked={s.briefing_enabled} onChange={set("briefing_enabled")} />
          Kirim rencana hari ini setiap pagi
        </label>
        <input type="time" className="input !w-auto" disabled={!s.briefing_enabled} value={s.briefing_time} onChange={set("briefing_time")} />
        <p className="text-xs text-stone-500">Muncul di notifikasi aplikasi, dan juga lewat email serta WhatsApp sesuai pengaturan pengingatmu.</p>
      </div>

      <button className="btn" disabled={busy}>{busy ? "Menyimpan..." : "Simpan preferensi"}</button>
    </form>
  );
}