import { useEffect, useState, useRef } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  Copy,
  CopyPlus,
  FileText,
  Lightbulb,
  Pencil,
  Quote,
  Sparkles,
  Star,
  Trash2,
} from "lucide-react";
import api from "../api/axios";
import { useActivity } from "../context/ActivityContext";
import { useToast } from "../context/ToastContext";
import ActionMenu from "../components/common/ActionMenu";
import ConfirmDialog from "../components/common/ConfirmDialog";
import ActivityForm from "../components/activity/ActivityForm";
import LinkedNotes from "../components/activity/LinkedNotes";
import StatusBadge from "../components/activity/StatusBadge";
import DeadlineBadge from "../components/activity/DeadlineBadge";
import {
  activityToText,
  copyText,
  errMsg,
  formatDate,
  fromLocalInput,
  today,
} from "../utils/format";

function Section({
  icon: Icon,
  title,
  text,
  tone = "",
  iconTone = "bg-primary-100 text-primary-700",
}) {
  return (
    <div className={`card ${tone}`}>
      <div className="mb-3 flex items-center gap-2.5">
        <span className={`rounded-lg p-1.5 ${iconTone}`}>
          <Icon size={16} />
        </span>
        <h2 className="text-sm font-semibold">{title}</h2>
      </div>
      <p className="whitespace-pre-line text-sm leading-relaxed text-stone-700">
        {text || <span className="text-stone-400">Belum diisi</span>}
      </p>
    </div>
  );
}

export default function ActivityDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const location = useLocation();
  const { state } = location;
  const toast = useToast();
  const { getActivity, updateActivity, removeActivity, regenerateActivity } =
    useActivity();

  const [a, setA] = useState(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dialog, setDialog] = useState(null); // "delete" | "regenerate"
  const [working, setWorking] = useState(false);

  useEffect(() => {
    getActivity(id)
      .then(setA)
      .catch(() => nav("/activities", { replace: true }));
  }, [id, getActivity, nav]);

  const toastShown = useRef(false);

  useEffect(() => {
    if (!state?.justCreated || toastShown.current) return;

    toastShown.current = true;

    toast.success("Aktivitas tersimpan");

    nav(location.pathname, {
      replace: true,
      state: null,
    });
  }, [state, nav, toast, location.pathname]);

  if (!a)
    return (
      <div className="mx-auto max-w-3xl space-y-3">
        <div className="skeleton h-32" />
        <div className="skeleton h-40" />
      </div>
    );

  const linked = !!(a.workspace_task_id || a.workspace_meeting_id);

  const save = async (f) => {
    setSaving(true);
    try {
      setA(
        await updateActivity(id, {
          title: f.title,
          category_id: Number(f.category_id),
          activity_date: f.activity_date,
          status: f.status,
          description: f.description,
          learning: f.learning,
          obstacle: f.obstacle,
          tags: f.tags,
          deadline_at: fromLocalInput(f.deadline_at),
          project_id: f.project_id ? Number(f.project_id) : null,
        }),
      );
      setEditing(false);
      toast.success("Perubahan disimpan");
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setSaving(false);
    }
  };
  const saveNotes = async (f) => {
    setSaving(true);
    try {
      setA(await updateActivity(id, f));
      setEditing(false);
      toast.success("Catatan disimpan");
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setSaving(false);
    }
  };

  const toggleFav = async () => {
    try {
      setA(await updateActivity(id, { is_favorite: !a.is_favorite }));
    } catch (e) {
      toast.error(errMsg(e));
    }
  };
  const copy = async () =>
    (await copyText(activityToText(a)))
      ? toast.success("Teks disalin")
      : toast.error("Gagal menyalin teks");
  const duplicate = async () => {
    try {
      const { data } = await api.post(`/activities/${id}/duplicate`, {
        date: today(),
      });
      toast.success("Disalin ke hari ini");
      nav(`/activities/${data.id}`);
    } catch (e) {
      toast.error(errMsg(e));
    }
  };
  const doRegenerate = async () => {
    setWorking(true);
    try {
      setA(await regenerateActivity(id));
      toast.success("Berhasil digenerate ulang");
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setWorking(false);
      setDialog(null);
    }
  };
  const doDelete = async () => {
    setWorking(true);
    try {
      await removeActivity(Number(id));
      toast.success("Aktivitas dihapus");
      nav("/activities", { replace: true });
    } catch (e) {
      toast.error(errMsg(e));
      setWorking(false);
      setDialog(null);
    }
  };

  if (editing)
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <button
          className="inline-flex items-center gap-1 text-sm text-stone-500 hover:text-stone-800"
          onClick={() => setEditing(false)}
        >
          <ArrowLeft size={16} /> Kembali
        </button>
        <h1 className="page-title">
          {linked ? "Catatan pribadi" : "Edit aktivitas"}
        </h1>
        {linked ? (
          <LinkedNotes
            activity={a}
            busy={saving}
            onSave={saveNotes}
            onCancel={() => setEditing(false)}
          />
        ) : (
          <ActivityForm
            edit
            initial={a}
            onSubmit={save}
            busy={saving}
            submitLabel="Simpan perubahan"
          />
        )}
      </div>
    );

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Link
        to="/activities"
        className="inline-flex items-center gap-1 text-sm text-stone-500 hover:text-stone-800"
      >
        <ArrowLeft size={16} /> Aktivitas
      </Link>

      <div className="card space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
          <span>{formatDate(a.activity_date)}</span>
          {a.Category && (
            <span className="rounded-full bg-sand px-2.5 py-0.5">
              {a.Category.name}
            </span>
          )}
          <StatusBadge status={a.status} />
          <DeadlineBadge activity={a} />
          {a.ai_generated && !linked && (
            <span className="flex items-center gap-1 text-primary-700">
              <Sparkles size={12} /> Disusun AI
            </span>
          )}
        </div>

        <h1 className="break-words text-2xl font-semibold tracking-tight">
          {a.title}
          {a.is_favorite && (
            <Star
              size={18}
              className="ml-2 inline fill-amber-400 text-amber-500"
            />
          )}
        </h1>

        {a.Tags?.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {a.Tags.map((t) => (
              <Link
                key={t.id}
                to={`/activities?tag=${encodeURIComponent(t.name)}`}
                className="rounded-full bg-primary-100 px-2.5 py-0.5 text-xs font-medium text-primary-800"
              >
                #{t.name}
              </Link>
            ))}
          </div>
        )}

        {linked && (
          <p className="rounded-xl bg-primary-50 px-3 py-2 text-sm text-stone-700">
            Berasal dari ruang <b>{a.Workspace?.name || "Together"}</b>. Judul,
            tanggal, dan status mengikuti ruang. Kamu bisa menambah pembelajaran
            dan kendala pribadi.{" "}
            {a.workspace_id && (
              <Link
                className="text-primary-700 underline"
                to={`/together/${a.workspace_id}?tab=${a.workspace_task_id ? "tasks" : "meetings"}`}
              >
                Buka di ruang
              </Link>
            )}
          </p>
        )}

        <div className="flex items-center gap-2 pt-1">
          <button className="btn" onClick={() => setEditing(true)}>
            <Pencil size={16} /> {linked ? "Catatan pribadi" : "Edit"}
          </button>
          <ActionMenu
            items={[
              { label: "Salin teks", icon: Copy, onClick: copy },
              {
                label: a.is_favorite ? "Hapus dari favorit" : "Tandai favorit",
                icon: Star,
                onClick: toggleFav,
              },
              !linked && {
                label: "Salin ke hari ini",
                icon: CopyPlus,
                onClick: duplicate,
              },
              !linked &&
                a.ai_generated &&
                a.activity_input && {
                  label: "Generate ulang dengan AI",
                  icon: Sparkles,
                  onClick: () => setDialog("regenerate"),
                },
              !linked && {
                label: "Hapus",
                icon: Trash2,
                danger: true,
                onClick: () => setDialog("delete"),
              },
            ]}
          />
        </div>
      </div>

      <Section
        icon={FileText}
        title="Uraian aktivitas"
        text={a.description || a.activity_input}
      />
      <div className="grid gap-4 md:grid-cols-2">
        <Section
          icon={Lightbulb}
          title="Pembelajaran yang diperoleh"
          text={a.learning}
          tone="bg-primary-50"
        />
        <Section
          icon={AlertTriangle}
          title="Kendala yang dialami"
          text={a.obstacle}
          tone="bg-amber-50"
          iconTone="bg-amber-100 text-amber-700"
        />
      </div>

      {a.ai_generated && a.activity_input && !linked && (
        <details className="card">
          <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-medium text-stone-600">
            <Quote size={16} /> Lihat cerita asli
          </summary>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-stone-600">
            {a.activity_input}
          </p>
        </details>
      )}

      <ConfirmDialog
        open={dialog === "regenerate"}
        title="Generate ulang dengan AI?"
        message="Uraian, pembelajaran, dan kendala saat ini akan ditimpa hasil baru."
        confirmLabel="Generate ulang"
        busy={working}
        onConfirm={doRegenerate}
        onCancel={() => setDialog(null)}
      />
      <ConfirmDialog
        open={dialog === "delete"}
        danger
        title="Hapus aktivitas ini?"
        message="Aktivitas dan riwayat generate AI-nya dihapus permanen."
        confirmLabel="Hapus"
        busy={working}
        onConfirm={doDelete}
        onCancel={() => setDialog(null)}
      />
    </div>
  );
}
