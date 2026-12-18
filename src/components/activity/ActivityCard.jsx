import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { Check, Copy, Star, Users } from "lucide-react";
import api from "../../api/axios";
import ActionMenu from "../common/ActionMenu";
import StatusBadge from "./StatusBadge";
import DeadlineBadge from "./DeadlineBadge";
import { useToast } from "../../context/ToastContext";
import { activityToText, copyText, errMsg, formatDate } from "../../utils/format";

export default function ActivityCard({ activity, showDate = true, onChange }) {
  const toast = useToast();
  const [a, setA] = useState(activity);
  useEffect(() => setA(activity), [activity]);

  const linked = !!(a.workspace_task_id || a.workspace_meeting_id); // status diatur dari ruang Together
  const done = a.status === "completed";

  const patch = async (body) => {
    const prev = a;
    setA({ ...a, ...body });
    try { await api.put(`/activities/${a.id}`, body); onChange?.(); }
    catch (e) { setA(prev); toast.error(errMsg(e)); }
  };
  const copy = async () =>
    (await copyText(activityToText(a))) ? toast.success("Teks disalin") : toast.error("Gagal menyalin teks");

  return (
    <motion.div whileHover={{ y: -1 }} transition={{ duration: 0.15 }}
      className="card flex items-start gap-3 !p-4 transition-colors hover:border-primary-300">
      {linked ? (
        <span className="mt-0.5 rounded-full bg-sky-100 p-1 text-sky-700" title="Dari Together"><Users size={14} /></span>
      ) : (
        <button type="button" aria-pressed={done} aria-label={done ? "Tandai belum selesai" : "Tandai selesai"}
          onClick={() => patch({ status: done ? "in_progress" : "completed" })}
          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition ${
            done ? "border-primary-600 bg-primary-600 text-white" : "border-stone-300 hover:border-primary-500"}`}>
          {done && (
            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 600, damping: 25 }}>
              <Check size={14} strokeWidth={3} />
            </motion.span>
          )}
        </button>
      )}

      <Link to={`/activities/${a.id}`} className="min-w-0 flex-1">
        <h3 className={`break-words font-medium ${done ? "text-stone-400 line-through" : "text-stone-900"}`}>
          {a.title}
          {a.is_favorite && <Star size={13} className="ml-1.5 inline fill-amber-400 text-amber-500" />}
        </h3>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-500">
          {showDate && <span>{formatDate(a.activity_date)}</span>}
          {a.Category && <span className="rounded-full bg-sand px-2 py-0.5">{a.Category.name}</span>}
          {linked && a.Workspace && <span className="rounded-full bg-sky-100 px-2 py-0.5 text-sky-700">{a.Workspace.name}</span>}
          {a.status === "planned" && <StatusBadge status="planned" />}
          <DeadlineBadge activity={a} />
          {a.Tags?.slice(0, 3).map((t) => <span key={t.id} className="text-primary-700">#{t.name}</span>)}
        </div>
      </Link>

      <ActionMenu items={[
        { label: a.is_favorite ? "Hapus dari favorit" : "Tandai favorit", icon: Star, onClick: () => patch({ is_favorite: !a.is_favorite }) },
        { label: "Salin teks", icon: Copy, onClick: copy },
      ]} />
    </motion.div>
  );
}