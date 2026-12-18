import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import TargetBar from "./TargetBar";
import DeadlineBadge from "../activity/DeadlineBadge";
import { today } from "../../utils/format";

export default function WeekCard() {
  const [targets, setTargets] = useState(null);
  const [upcoming, setUpcoming] = useState(null);

  useEffect(() => {
    api.get("/targets", { params: { date: today() } })
      .then((r) => setTargets(r.data.items.filter((t) => t.is_active))).catch(() => setTargets([]));
    api.get("/activities/upcoming").then((r) => setUpcoming(r.data)).catch(() => setUpcoming([]));
  }, []);

  if (!targets || !upcoming) return <div className="skeleton h-28" />;
  if (!targets.length && !upcoming.length) return null;

  return (
    <section className="card space-y-4">
      <h2 className="font-semibold">Minggu ini</h2>
      {upcoming.length > 0 && (
        <ul className="divide-y divide-sand">
          {upcoming.slice(0, 3).map((a) => (
            <li key={a.id}>
              <Link to={`/activities/${a.id}`} className="flex items-center gap-3 py-2 hover:opacity-80">
                <span className="min-w-0 flex-1 truncate text-sm">{a.title}</span>
                <DeadlineBadge activity={a} />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {targets.length > 0 && (
        <div className="space-y-3">
          {targets.map((t) => <TargetBar key={t.id} t={t} />)}
          <Link to="/insight/targets" className="inline-block text-sm text-primary-700 underline">Atur target</Link>
        </div>
      )}
    </section>
  );
}