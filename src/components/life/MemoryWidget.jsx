import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { History } from "lucide-react";
import api from "../../api/axios";
import MemoryGroups from "./MemoryGroups";

export default function MemoryWidget() {
  const [groups, setGroups] = useState(null);
  useEffect(() => { api.get("/memory").then((r) => setGroups(r.data)).catch(() => setGroups([])); }, []);
  if (!groups || groups.length === 0) return null;
  return (
    <div className="card space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-semibold"><History size={18} className="text-primary-700" /> Memory Lane</h2>
        <Link to="/memory" className="text-sm text-primary-700 underline">Selengkapnya</Link>
      </div>
      <MemoryGroups groups={groups} limit={2} />
    </div>
  );
}