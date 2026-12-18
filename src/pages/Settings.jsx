import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ChevronRight, KeyRound, LayoutTemplate, Tags, User } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import PillTabs from "../components/common/PillTabs";
import PageHeader from "../components/common/PageHeader";
import NotificationCard from "../components/settings/NotificationCard";
import CollabNotificationCard from "../components/settings/CollabNotificationCard";
import LifePrefsCard from "../components/settings/LifePrefsCard";
import SecurityCard from "../components/settings/SecurityCard";
import BackupCard from "../components/settings/BackupCard";
import { errMsg } from "../utils/format";

const TABS = [
  { key: "profile", label: "Profil" },
  { key: "notif", label: "Notifikasi" },
  { key: "security", label: "Keamanan" },
  { key: "data", label: "Data" },
];

function ProfileCard() {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const [name, setName] = useState(user.name);
  const save = async (e) => {
    e.preventDefault();
    try { updateUser((await api.put("/auth/profile", { name })).data); toast.success("Profil diperbarui"); }
    catch (err) { toast.error(errMsg(err)); }
  };
  return (
    <form onSubmit={save} className="card space-y-4">
      <h2 className="flex items-center gap-2 font-semibold"><User size={18} /> Profil</h2>
      <div>
        <label className="label">Email</label>
        <input className="input bg-sand/50" value={user.email || ""} disabled />
      </div>
      <div>
        <label className="label">Nama</label>
        <input className="input" required value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <button className="btn" disabled={name.trim() === user.name}>Simpan</button>
    </form>
  );
}

function PasswordCard() {
  const { user, applySession } = useAuth();
  const toast = useToast();
  const [pw, setPw] = useState({ current_password: "", new_password: "" });
  const save = async (e) => {
    e.preventDefault();
    try {
      applySession((await api.put("/auth/password", pw)).data); // token baru, perangkat lain keluar
      setPw({ current_password: "", new_password: "" });
      toast.success(user.has_password ? "Password diperbarui" : "Password dibuat");
    } catch (err) { toast.error(errMsg(err)); }
  };
  return (
    <form onSubmit={save} className="card space-y-4">
      <h2 className="flex items-center gap-2 font-semibold"><KeyRound size={18} /> {user.has_password ? "Ganti password" : "Buat password"}</h2>
      {user.has_password && (
        <input type="password" className="input" placeholder="Password saat ini" required autoComplete="current-password"
          value={pw.current_password} onChange={(e) => setPw({ ...pw, current_password: e.target.value })} />
      )}
      <input type="password" className="input" placeholder="Password baru (min. 6 karakter)" required minLength={6} autoComplete="new-password"
        value={pw.new_password} onChange={(e) => setPw({ ...pw, new_password: e.target.value })} />
      <button className="btn">{user.has_password ? "Ganti password" : "Buat password"}</button>
    </form>
  );
}

const LinkRow = ({ to, icon: Icon, title, desc }) => (
  <Link to={to} className="flex items-center gap-3 rounded-xl px-3 py-3 transition hover:bg-stone-50">
    <span className="rounded-lg bg-primary-100 p-2 text-primary-700"><Icon size={16} /></span>
    <span className="min-w-0 flex-1">
      <span className="block text-sm font-medium">{title}</span>
      <span className="block text-xs text-stone-500">{desc}</span>
    </span>
    <ChevronRight size={16} className="text-stone-400" />
  </Link>
);

export default function Settings() {
  const { user } = useAuth();
  const [sp, setSp] = useSearchParams();
  const tab = TABS.some((t) => t.key === sp.get("tab")) ? sp.get("tab") : "profile";

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <PageHeader title="Akun dan pengaturan" />
      <PillTabs id="settings" tabs={TABS} value={tab} onChange={(k) => setSp({ tab: k }, { replace: true })} />

      <div className="space-y-5">
        {tab === "profile" && (
          <>
            <ProfileCard />
            <div className="card !p-2">
              <LinkRow to="/templates" icon={LayoutTemplate} title="Template aktivitas" desc="Simpan aktivitas yang berulang" />
              {user.role === "admin" && (
                <LinkRow to="/admin/categories" icon={Tags} title="Kelola kategori" desc="Hanya untuk admin" />
              )}
            </div>
          </>
        )}
        {tab === "notif" && (<><NotificationCard /><LifePrefsCard /><CollabNotificationCard /></>)}
        {tab === "security" && (<><PasswordCard /><SecurityCard /></>)}
        {tab === "data" && <BackupCard />}
      </div>
    </div>
  );
}