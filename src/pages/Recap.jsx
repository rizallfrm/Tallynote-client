import { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Sparkles } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useActivity } from "../context/ActivityContext";
import { useToast } from "../context/ToastContext";
import RecapToolbar from "../components/summary/RecapToolbar";
import StatCard from "../components/summary/StatCard";
import TargetBar from "../components/summary/TargetBar";
import WeeklyReflection from "../components/summary/WeeklyReflection";
import ActivityCard from "../components/activity/ActivityCard";
import PrintReport from "../components/report/PrintReport";
import { Item, Stagger } from "../components/motion/Reveal";
import { downloadCSV, downloadXLSX } from "../utils/export";
import { activitiesToText, copyText, eachDay, errMsg, formatDate, periodLabel, today } from "../utils/format";

const LABEL = { daily: "harian", weekly: "mingguan", monthly: "bulanan" };

export default function Recap() {
  const { user } = useAuth();
  const { recap, fetchRecap, generateAiSummary, aiLoading } = useActivity();
  const toast = useToast();
  const [range, setRange] = useState("daily");
  const [date, setDate] = useState(today());
  const [aiText, setAiText] = useState("");
  const [targets, setTargets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setAiText("");
    fetchRecap(range, date)
      .then((r) => { if (range === "daily") setAiText(r.perDay?.[0]?.ai_summary || ""); })
      .catch((e) => toast.error(errMsg(e)))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [range, date, fetchRecap]);

  useEffect(() => {
    if (range !== "weekly") { setTargets([]); return; }
    api.get("/targets", { params: { date } })
      .then(({ data }) => setTargets(data.items.filter((t) => t.is_active))).catch(() => setTargets([]));
  }, [range, date]);

  const acts = useMemo(() => recap?.activities || [], [recap]);
  const completed = acts.filter((a) => a.status === "completed").length;
  const rate = acts.length ? Math.round((completed / acts.length) * 100) : 0;
  const period = recap ? periodLabel(range, recap.start, recap.end) : "";

  const chartData = useMemo(() => {
    if (!recap || range === "daily") return [];
    return eachDay(recap.start, recap.end).map((d) => {
      const list = acts.filter((a) => a.activity_date === d);
      const label = range === "weekly"
        ? new Date(`${d}T00:00:00`).toLocaleDateString("id-ID", { weekday: "short" })
        : String(Number(d.slice(8)));
      return { tanggal: label, Total: list.length, Selesai: list.filter((a) => a.status === "completed").length };
    });
  }, [recap, acts, range]);

  const grouped = acts.reduce((m, a) => ((m[a.activity_date] ||= []).push(a), m), {});
  const learnings = acts.filter((a) => a.learning);
  const obstacles = acts.filter((a) => a.obstacle && !/tidak ada kendala/i.test(a.obstacle));

  const makeAi = async () => {
    try { setAiText(await generateAiSummary(date, range)); }
    catch (e) { toast.error(errMsg(e)); }
  };

  const base = () => `jurnal-${range}-${recap.start}_${recap.end}`;
  const exportCsv = () => downloadCSV(acts, `${base()}.csv`);
  const exportXlsx = async () => {
    try {
      await downloadXLSX(acts, `${base()}.xlsx`, { title: `Laporan Jurnal Aktivitas ${LABEL[range]}`, name: user.name, period, targets });
      toast.success("File Excel dibuat");
    } catch (e) { console.error(e); toast.error("Gagal membuat file Excel"); }
  };
  const printPdf = () => {
    const old = document.title;
    const root = document.documentElement;
    const wasDark = root.classList.contains("dark");
    document.title = `Jurnal ${LABEL[range]} ${recap.start}`;
    root.classList.remove("dark"); // kertas selalu terang
    window.print();
    if (wasDark) root.classList.add("dark");
    document.title = old;
  };
  const copyRecap = async () => {
    const text = [
      `Rekap Jurnal ${LABEL[range]}`, `Periode: ${period}`,
      `Total ${acts.length} aktivitas, ${completed} selesai (${rate}%)`,
      aiText ? `\nRingkasan AI:\n${aiText}` : "",
      "\n========================================\n", activitiesToText(acts),
    ].join("\n");
    (await copyText(text)) ? toast.success("Rekap disalin") : toast.error("Gagal menyalin");
  };

  return (
    <>
      <div className="space-y-6 print:hidden">
        <RecapToolbar range={range} onRange={setRange} date={date} onDate={setDate} period={period}
          canExport={acts.length > 0} onExcel={exportXlsx} onCsv={exportCsv} onPdf={printPdf} onCopy={copyRecap} />

        {loading ? (
          <div className="grid grid-cols-3 gap-4">{[1, 2, 3].map((i) => <div key={i} className="skeleton h-24" />)}</div>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              <StatCard label="Aktivitas" value={acts.length} />
              <StatCard label="Selesai" value={completed} />
              <StatCard label="Tingkat selesai" value={rate} suffix="%" />
            </div>

            {targets.length > 0 && (
              <div className="card space-y-4">
                <h2 className="font-semibold">Target minggu ini</h2>
                {targets.map((t) => <TargetBar key={t.id} t={t} />)}
              </div>
            )}

            {range === "weekly" ? (
              <WeeklyReflection date={date} disabled={!acts.length} />
            ) : (
              <div className="card space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2 font-semibold">
                    <Sparkles size={18} className="text-primary-700" /> Ringkasan AI {LABEL[range]}
                  </h2>
                  {acts.length > 0 && (
                    <button className="btn-ghost !py-1.5 text-sm" onClick={makeAi} disabled={aiLoading}>
                      {aiLoading ? "Menyusun..." : aiText ? "Buat ulang" : "Buat ringkasan"}
                    </button>
                  )}
                </div>
                <p className="whitespace-pre-line text-sm leading-relaxed text-stone-700">
                  {aiText || (acts.length ? "Belum ada ringkasan. Klik tombol untuk membuatnya." : "Belum ada aktivitas pada periode ini.")}
                </p>
              </div>
            )}

            {chartData.length > 0 && (
              <div className="card">
                <h2 className="mb-3 font-semibold">Aktivitas per hari</h2>
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgb(234, 226, 214)" />
                      <XAxis dataKey="tanggal" fontSize={12} />
                      <YAxis allowDecimals={false} fontSize={12} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="Total" fill="rgb(234, 226, 214)" stroke="rgb(139, 154, 110)" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="Selesai" fill="rgb(139, 154, 110)" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {range !== "daily" && (learnings.length > 0 || obstacles.length > 0) && (
              <details className="card">
                <summary className="cursor-pointer font-semibold">
                  Pembelajaran ({learnings.length}) dan kendala ({obstacles.length})
                </summary>
                <div className="mt-4 grid gap-6 md:grid-cols-2">
                  {[["Pembelajaran", learnings, "learning"], ["Kendala", obstacles, "obstacle"]].map(([title, list, key]) => (
                    <div key={title}>
                      <h3 className="mb-2 text-sm font-semibold text-stone-600">{title}</h3>
                      {list.length === 0 ? <p className="text-sm text-stone-500">Tidak ada.</p> : (
                        <ul className="space-y-3 text-sm">
                          {list.map((a) => (
                            <li key={a.id}>
                              <div className="text-xs text-stone-500">{formatDate(a.activity_date)} · {a.title}</div>
                              <div>{a[key]}</div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </details>
            )}

            <section className="space-y-5">
              {Object.keys(grouped).length === 0 && (
                <div className="card py-10 text-center text-stone-500">Tidak ada aktivitas pada periode ini.</div>
              )}
              {Object.entries(grouped).map(([d, list]) => (
                <div key={d}>
                  {range !== "daily" && <h3 className="mb-2 text-sm font-semibold text-stone-500">{formatDate(d)}</h3>}
                  <Stagger className="space-y-2" gap={0.04}>
                    {list.map((a) => <Item key={a.id}><ActivityCard activity={a} showDate={false} /></Item>)}
                  </Stagger>
                </div>
              ))}
            </section>
          </>
        )}
      </div>

      <PrintReport user={user} range={range} recap={recap} aiText={aiText} targets={targets} />
    </>
  );
}