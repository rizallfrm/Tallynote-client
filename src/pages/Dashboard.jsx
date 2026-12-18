import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Plus } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useActivity } from "../context/ActivityContext";
import { useToast } from "../context/ToastContext";
import ActivityCard from "../components/activity/ActivityCard";
import GettingStarted from "../components/common/GettingStarted";
import Heatmap from "../components/summary/Heatmap";
import WeekCard from "../components/summary/WeekCard";
import MoodWidget from "../components/life/MoodWidget";
import MemoryWidget from "../components/life/MemoryWidget";
import CountUp from "../components/motion/CountUp";
import { Item, Stagger } from "../components/motion/Reveal";
import { errMsg, formatDate, greeting, today } from "../utils/format";

gsap.registerPlugin(useGSAP);

// satu kolom untuk menambah rencana ke hari ini (tanpa form panjang)
function QuickAdd({ onAdded }) {
  const { categories } = useActivity();
  const toast = useToast();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const cat = categories.find((c) => c.name === "Lainnya") || categories[0];

  const submit = async (e) => {
    e.preventDefault();
    const title = text.trim();
    if (!title || !cat || busy) return;
    setBusy(true);
    try {
      await api.post("/activities/plan", { titles: [title], date: today(), category_id: cat.id });
      setText("");
      onAdded();
    } catch (err) { toast.error(errMsg(err)); }
    finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="flex gap-2">
      <input className="input" maxLength={200} value={text} onChange={(e) => setText(e.target.value)}
        placeholder="Tambah cepat untuk hari ini, lalu Enter" aria-label="Tambah cepat" />
      <button className="btn shrink-0" disabled={busy || !text.trim() || !cat} aria-label="Tambah"><Plus size={16} /></button>
    </form>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { stats, recap, fetchStats, fetchRecap } = useActivity();
  const heroRef = useRef(null);

  const refresh = useCallback(() => {
    fetchStats().catch(() => {});
    fetchRecap("daily", today()).catch(() => {});
  }, [fetchStats, fetchRecap]);
  useEffect(() => { refresh(); }, [refresh]);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.from(".hero-in", { y: 14, opacity: 0, duration: 0.5, ease: "power3.out", stagger: 0.08 });
    },
    { scope: heroRef }
  );

  const t = recap?.range === "daily" && recap.start === today() ? recap : null;
  const list = t?.activities ?? [];
  const doneCount = list.filter((a) => a.status === "completed").length;

  const sentence = !stats
    ? "Memuat ringkasanmu..."
    : list.length > 0
    ? `${doneCount} dari ${list.length} selesai hari ini.`
    : stats.streak > 0
    ? `Streak ${stats.streak} hari sedang berjalan. Catat satu hal hari ini untuk menjaganya.`
    : "Belum ada catatan hari ini. Mulai dengan satu hal kecil.";

  const figures = [
    ["Streak (hari)", stats?.streak, ""],
    ["Selesai bulan ini", stats?.month.rate, "%"],
    ["Hari aktif minggu ini", stats?.activeDaysThisWeek, "/7"],
  ];

  return (
    <div className="space-y-6">
      <section ref={heroRef} className="rounded-3xl bg-linear-to-br from-primary-600 to-primary-800 p-6 text-white shadow-md sm:p-8">
        <p className="hero-in text-sm text-white/80">{formatDate(today())}</p>
        <h1 className="hero-in mt-1 text-2xl font-semibold sm:text-3xl">{greeting()}, {user.name.split(" ")[0]}</h1>
        <p className="hero-in mt-2 max-w-lg text-white/85">{sentence}</p>
        <dl className="hero-in mt-6 grid grid-cols-3 gap-3">
          {figures.map(([label, v, suffix]) => (
            <div key={label} className="rounded-2xl bg-white/10 px-3 py-2.5">
              <dt className="text-xs text-white/75">{label}</dt>
              <dd className="mt-0.5 text-xl font-semibold sm:text-2xl"><CountUp value={v ?? "–"} suffix={suffix} /></dd>
            </div>
          ))}
        </dl>
      </section>

      {stats?.total === 0 && <GettingStarted />}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="card space-y-4">
            <h2 className="font-semibold">Hari ini</h2>
            <QuickAdd onAdded={refresh} />
            {!t ? (
              <div className="skeleton h-20" />
            ) : list.length === 0 ? (
              <p className="py-4 text-center text-sm text-stone-500">Belum ada aktivitas. Tambahkan di kolom atas.</p>
            ) : (
              <Stagger className="space-y-2">
                {list.map((a) => (
                  <Item key={a.id}><ActivityCard activity={a} showDate={false} onChange={refresh} /></Item>
                ))}
              </Stagger>
            )}
          </section>

          {stats && (
            <section className="card">
              <h2 className="mb-3 font-semibold">Konsistensi 12 minggu</h2>
              <Heatmap data={stats.heatmap} today={stats.today} />
            </section>
          )}
        </div>

        <div className="space-y-6">
          <WeekCard />
          <MoodWidget />
          <MemoryWidget />
        </div>
      </div>
    </div>
  );
}