import { useEffect, useState } from "react";
import { History } from "lucide-react";
import api from "../api/axios";
import EmptyState from "../components/common/EmptyState";
import PageHeader from "../components/common/PageHeader";
import MemoryGroups from "../components/life/MemoryGroups";

export default function Memory() {
  const [groups, setGroups] = useState(null);
  useEffect(() => { api.get("/memory").then((r) => setGroups(r.data)).catch(() => setGroups([])); }, []);
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <PageHeader title="Memory Lane" subtitle="Yang kamu catat pada tanggal yang sama di masa lalu." />
      {!groups ? <div className="skeleton h-32" /> : groups.length === 0 ? (
        <EmptyState icon={History} title="Belum ada kenangan untuk hari ini"
          description="Catatan dari 1, 3, dan 6 bulan lalu, serta tahun-tahun sebelumnya, akan muncul di sini seiring waktu." />
      ) : <MemoryGroups groups={groups} />}
    </div>
  );
}