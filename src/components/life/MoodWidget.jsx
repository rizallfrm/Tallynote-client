import { useEffect, useState } from "react";
import api from "../../api/axios";
import { useToast } from "../../context/ToastContext";
import { errMsg } from "../../utils/format";

const FACES = [[1, "😞", "Berat"], [2, "😕", "Kurang"], [3, "😐", "Biasa"], [4, "🙂", "Baik"], [5, "😄", "Hebat"]];

export default function MoodWidget() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const load = () => api.get("/mood", { params: { days: 14 } }).then((r) => setData(r.data)).catch(() => setData({ today: null, days: [] }));
  useEffect(() => { load(); }, []);

  const pick = async (mood) => {
    setData((d) => ({ ...d, today: mood }));
    try { await api.put("/mood", { mood }); load(); } catch (e) { toast.error(errMsg(e)); load(); }
  };
  if (!data) return null;
  const face = (m) => FACES.find((f) => f[0] === m)?.[1];

  return (
    <div className="card space-y-3">
      <h2 className="font-semibold">Bagaimana harimu sejauh ini?</h2>
      <div className="flex gap-2">
        {FACES.map(([m, emoji, label]) => (
          <button key={m} onClick={() => pick(m)} aria-label={label} title={label}
            className={`flex-1 rounded-xl border py-2 text-2xl transition ${data.today === m ? "border-primary-600 bg-primary-100" : "border-sand bg-white hover:bg-stone-50"}`}>
            {emoji}
          </button>
        ))}
      </div>
      {data.days.length > 1 && (
        <div className="flex flex-wrap gap-1 text-lg" title="14 hari terakhir">
          {[...data.days].reverse().map((d) => <span key={d.day} title={d.day}>{face(d.mood)}</span>)}
        </div>
      )}
    </div>
  );
}