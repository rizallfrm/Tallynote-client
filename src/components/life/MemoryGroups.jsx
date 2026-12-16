import { Link } from "react-router-dom";
import StatusBadge from "../activity/StatusBadge";
import { formatDate } from "../../utils/format";

export default function MemoryGroups({ groups, limit }) {
  const shown = limit ? groups.slice(0, limit) : groups;
  return (
    <div className="space-y-4">
      {shown.map((g) => (
        <section key={g.date} className="space-y-2">
          <h3 className="text-sm font-semibold text-primary-800">
            {g.label} <span className="font-normal text-stone-500">· {formatDate(g.date)}</span>
          </h3>
          {g.activities.map((a) => (
            <Link key={`a${a.id}`} to={`/activities/${a.id}`} className="block rounded-xl border border-sand bg-white p-3 transition hover:border-primary-300">
              <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                {a.Category && <span className="rounded-full bg-sand px-2 py-0.5">{a.Category.name}</span>}
                <StatusBadge status={a.status} />
              </div>
              <div className="mt-1 break-words font-medium">{a.title}</div>
              {(a.learning || a.description) && <p className="mt-0.5 line-clamp-2 text-sm text-stone-600">{a.learning || a.description}</p>}
            </Link>
          ))}
          {g.notes.map((n) => (
            <Link key={`n${n.id}`} to={`/notes?kind=${n.kind}`} className="block rounded-xl border border-sand bg-white p-3 transition hover:border-primary-300">
              <div className="text-xs capitalize text-stone-500">{n.kind}</div>
              <div className="mt-0.5 line-clamp-2 text-sm">{n.title || n.body}</div>
            </Link>
          ))}
        </section>
      ))}
    </div>
  );
}