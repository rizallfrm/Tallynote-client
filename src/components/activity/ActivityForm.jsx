import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, ChevronDown, Loader2, Sparkles } from "lucide-react";
import api from "../../api/axios";
import { useActivity } from "../../context/ActivityContext";
import { useToast } from "../../context/ToastContext";
import TagInput from "./TagInput";
import VoiceButton from "./VoiceButton";
import { STATUS, errMsg, toLocalInput, today } from "../../utils/format";
import { EASE } from "../../lib/motion";

const blank = {
  title: "", category_id: "", activity_date: today(), status: "in_progress", project_id: "", deadline_at: "",
  activity_input: "", description: "", learning: "", obstacle: "",
};
const AI_FIELDS = [
  ["description", "Uraian aktivitas"],
  ["learning", "Pembelajaran yang diperoleh"],
  ["obstacle", "Kendala yang dialami"],
];

export default function ActivityForm({
  initial, onSubmit, onGenerate, busy, aiBusy, aiError, edit = false, submitLabel = "Simpan",
}) {
  const { categories } = useActivity();
  const toast = useToast();

  const [f, setF] = useState(() => ({
    ...blank,
    ...initial,
    category_id: initial?.category_id ? String(initial.category_id) : "",
    project_id: initial?.project_id ? String(initial.project_id) : "",
    tags: initial?.tags ?? initial?.Tags?.map((t) => t.name) ?? [],
    deadline_at: toLocalInput(initial?.deadline_at),
    activity_input: initial?.activity_input || "",
    description: initial?.description || "",
    learning: initial?.learning || "",
    obstacle: initial?.obstacle || "",
  }));
  const [step, setStep] = useState(edit ? "manual" : "write"); // write | review | manual
  const [more, setMore] = useState(edit);
  const [templates, setTemplates] = useState([]);
  const [projects, setProjects] = useState([]);
  const [cooldown, setCooldown] = useState(0);

  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));
  const append = (k) => (t) =>
    setF((p) => ({ ...p, [k]: p[k] + (p[k] && !/\s$/.test(p[k]) ? " " : "") + t }));

  // kategori terisi otomatis supaya form bisa langsung disimpan
  useEffect(() => {
    if (f.category_id || !categories.length) return;
    const def = categories.find((c) => c.name === "Lainnya") || categories[0];
    setF((p) => ({ ...p, category_id: String(def.id) }));
  }, [categories, f.category_id]);

  useEffect(() => {
    if (!edit) api.get("/templates").then((r) => setTemplates(r.data)).catch(() => {});
    api.get("/projects")
      .then((r) => setProjects(r.data.filter((p) => p.status !== "done" || String(p.id) === f.project_id)))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { setCooldown(aiError?.retryAfter || 0); }, [aiError]);
  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  const storyOk = f.activity_input.trim().length >= 10;
  const canGenerate = storyOk && !aiBusy && cooldown <= 0;

  const generate = async () => {
    if (!canGenerate) return;
    const data = await onGenerate(f.activity_input);
    if (data) { setF((p) => ({ ...p, ...data })); setStep("review"); }
  };
  const toManual = () => {
    setF((p) => ({ ...p, description: p.description || p.activity_input }));
    setStep("manual");
  };
  const toAi = () => {
    setF((p) => ({ ...p, activity_input: p.activity_input || p.description }));
    setStep("write");
  };

  const applyTemplate = (id) => {
    const t = templates.find((x) => String(x.id) === id);
    if (!t) return;
    setF((p) => ({
      ...p, title: t.title,
      category_id: t.category_id ? String(t.category_id) : p.category_id,
      activity_input: t.activity_input || p.activity_input,
    }));
  };
  const saveTemplate = async () => {
    if (!f.title.trim()) return toast.error("Isi judul dulu untuk dijadikan template");
    try {
      await api.post("/templates", {
        name: f.title.trim().slice(0, 100), title: f.title.trim(),
        category_id: f.category_id || null,
        activity_input: (step === "manual" ? f.description : f.activity_input) || "",
      });
      toast.success("Template tersimpan");
    } catch (e) { toast.error(errMsg(e)); }
  };

  const submit = (e) => {
    e.preventDefault();
    if (step === "write") return generate(); // Enter di langkah awal = susun dengan AI, bukan simpan
    if (!f.category_id) { setMore(true); return toast.error("Pilih kategori dulu"); }
    onSubmit(f, { mode: edit ? "edit" : step === "manual" ? "manual" : "ai" });
  };

  const catName = categories.find((c) => String(c.id) === f.category_id)?.name || "Pilih kategori";
  const dateLabel = f.activity_date === today()
    ? "Hari ini"
    : new Date(`${f.activity_date}T00:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "short" });

  const SaveButton = (
    <button className="btn" disabled={busy || aiBusy}>
      {busy && <Loader2 size={16} className="animate-spin" />} {busy ? "Menyimpan..." : edit ? submitLabel : "Simpan"}
    </button>
  );
  const linkBtn = "text-sm text-stone-500 underline hover:text-stone-800";

  return (
    <form onSubmit={submit} className="card space-y-5">
      {!edit && step === "write" && templates.length > 0 && (
        <select className="input !py-2 text-sm" defaultValue=""
          onChange={(e) => { applyTemplate(e.target.value); e.target.value = ""; }} aria-label="Template">
          <option value="">Mulai dari template (opsional)</option>
          {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      )}

      <div>
        <label className="label">Judul</label>
        <input className="input" required maxLength={200} value={f.title} onChange={set("title")}
          placeholder="Contoh: Belajar membuat REST API" />
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={step} className="space-y-4"
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18, ease: EASE }}>

          {step === "write" && (
            <>
              <div>
                <div className="mb-1 flex items-center justify-between gap-2">
                  <label className="label !mb-0">Ceritakan aktivitasmu</label>
                  <VoiceButton onText={append("activity_input")} />
                </div>
                <textarea className="input min-h-32" value={f.activity_input} onChange={set("activity_input")}
                  placeholder="Tulis bebas, tidak perlu rapi. AI akan merapikannya jadi uraian, pembelajaran, dan kendala." />
              </div>

              {aiError && (
                <p className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  <AlertTriangle size={16} className="mt-0.5 shrink-0" /> {aiError.message}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-4">
                <button type="button" className="btn" onClick={generate} disabled={!canGenerate}>
                  {aiBusy ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                  {aiBusy ? "AI menyusun..." : cooldown > 0 ? `Coba lagi ${cooldown} dtk` : "Susun dengan AI"}
                </button>
                <button type="button" className={linkBtn} onClick={toManual}>Isi manual saja</button>
              </div>
              {!storyOk && <p className="-mt-2 text-xs text-stone-400">Tulis minimal 10 karakter untuk mengaktifkan AI.</p>}
            </>
          )}

          {step === "review" && (
            <>
              <p className="flex items-start gap-2 rounded-xl bg-primary-50 px-3 py-2 text-sm text-primary-800">
                <Sparkles size={16} className="mt-0.5 shrink-0" />
                Hasil AI. Periksa dan edit bila perlu. Bagian kendala berisi refleksi dari AI, sesuaikan jika tidak cocok.
              </p>
              {AI_FIELDS.map(([k, label]) => (
                <div key={k}>
                  <label className="label">{label}</label>
                  <textarea className="input min-h-24" value={f[k]} onChange={set(k)} />
                </div>
              ))}
              <div className="flex flex-wrap items-center gap-4">
                {SaveButton}
                <button type="button" className={linkBtn} onClick={() => setStep("write")}>Susun ulang</button>
              </div>
            </>
          )}

          {step === "manual" && (
            <>
              <div>
                <div className="mb-1 flex items-center justify-between gap-2">
                  <label className="label !mb-0">Uraian aktivitas <span className="text-red-500">*</span></label>
                  <VoiceButton onText={append("description")} />
                </div>
                <textarea className="input min-h-28" required minLength={10} value={f.description} onChange={set("description")}
                  placeholder="Apa yang kamu kerjakan?" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Pembelajaran <span className="text-stone-400">(opsional)</span></label>
                  <textarea className="input min-h-20" value={f.learning} onChange={set("learning")} />
                </div>
                <div>
                  <label className="label">Kendala <span className="text-stone-400">(opsional)</span></label>
                  <textarea className="input min-h-20" value={f.obstacle} onChange={set("obstacle")} />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                {SaveButton}
                {!edit && <button type="button" className={linkBtn} onClick={toAi}>Pakai AI</button>}
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {/* semua opsi tambahan dilipat dalam satu baris ringkasan */}
      <div className="rounded-xl border border-sand">
        <button type="button" aria-expanded={more} onClick={() => setMore((m) => !m)}
          className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm">
          <span className="min-w-0 flex-1 truncate text-stone-600">
            {catName} · {dateLabel} · {STATUS[f.status]?.label}{f.deadline_at ? " · ada deadline" : ""}
          </span>
          <span className="flex shrink-0 items-center gap-1 text-primary-700">
            Ubah <ChevronDown size={16} className={`transition ${more ? "rotate-180" : ""}`} />
          </span>
        </button>
        <AnimatePresence initial={false}>
          {more && (
            <motion.div className="overflow-hidden" initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22, ease: EASE }}>
              <div className="grid gap-4 border-t border-sand p-3 sm:grid-cols-2">
                <div>
                  <label className="label">Kategori</label>
                  <select className="input" value={f.category_id} onChange={set("category_id")}>
                    <option value="">Pilih kategori...</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Tanggal</label>
                  <input type="date" className="input" value={f.activity_date} onChange={set("activity_date")} required />
                </div>
                <div>
                  <label className="label">Status</label>
                  <select className="input" value={f.status} onChange={set("status")}>
                    {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                </div>
                {projects.length > 0 && (
                  <div>
                    <label className="label">Proyek</label>
                    <select className="input" value={f.project_id} onChange={set("project_id")}>
                      <option value="">Tanpa proyek</option>
                      {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                )}
                <div className="sm:col-span-2">
                  <label className="label">Deadline <span className="text-stone-400">(pengingat dikirim otomatis)</span></label>
                  <div className="flex flex-wrap items-center gap-3">
                    <input type="datetime-local" className="input !w-auto" value={f.deadline_at} onChange={set("deadline_at")} />
                    {f.deadline_at && (
                      <button type="button" className={linkBtn} onClick={() => setF((p) => ({ ...p, deadline_at: "" }))}>Hapus deadline</button>
                    )}
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="label">Tag <span className="text-stone-400">(maks. 8)</span></label>
                  <TagInput value={f.tags} onChange={(tags) => setF((p) => ({ ...p, tags }))} />
                </div>
                {!edit && (
                  <div className="sm:col-span-2">
                    <button type="button" className={linkBtn} onClick={saveTemplate}>Simpan isian ini sebagai template</button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </form>
  );
}