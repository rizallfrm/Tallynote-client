import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Mail, ShieldAlert, Trash2 } from "lucide-react";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import ConfirmDialog from "../common/ConfirmDialog";
import { errMsg } from "../../utils/format";

export default function SecurityCard() {
  const { user, applySession, logout } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const [em, setEm] = useState({ new_email: "", password: "", code: "", sent: false });
  const [del, setDel] = useState({ open: false, confirm: "", password: "" });
  const [busy, setBusy] = useState("");

  const run = async (name, fn) => {
    setBusy(name);
    try { await fn(); } catch (e) { toast.error(errMsg(e)); } finally { setBusy(""); }
  };

  const sendCode = (e) => { e.preventDefault(); return run("send", async () => {
    toast.success((await api.post("/auth/email/change", { new_email: em.new_email, password: em.password })).data.message);
    setEm((p) => ({ ...p, sent: true }));
  }); };

  const confirm = (e) => { e.preventDefault(); return run("confirm", async () => {
    applySession((await api.post("/auth/email/confirm", { code: em.code })).data);
    setEm({ new_email: "", password: "", code: "", sent: false });
    toast.success("Email diperbarui");
  }); };

  const logoutAll = () => run("all", async () => {
    applySession((await api.post("/auth/logout-all")).data);
    toast.success("Semua perangkat lain sudah keluar");
  });

  const deleteAccount = () => run("del", async () => {
    await api.delete("/auth/account", { data: { confirm: del.confirm, password: del.password } });
    logout();
    nav("/login", { replace: true });
  });

  return (
    <div className="card space-y-6">
      <h2 className="flex items-center gap-2 font-semibold"><ShieldAlert size={18} /> Keamanan akun</h2>

      <form onSubmit={em.sent ? confirm : sendCode} className="space-y-3">
        <h3 className="flex items-center gap-2 text-sm font-medium"><Mail size={15} /> Ganti email</h3>
        <p className="text-xs text-stone-500">Email saat ini: {user.email}. Kode verifikasi dikirim ke email baru.</p>
        <input type="email" className="input" placeholder="Email baru" required value={em.new_email} disabled={em.sent}
          onChange={(e) => setEm({ ...em, new_email: e.target.value })} />
        {user.has_password && !em.sent && (
          <input type="password" className="input" placeholder="Password saat ini" required value={em.password}
            onChange={(e) => setEm({ ...em, password: e.target.value })} />
        )}
        {em.sent && (
          <input className="input text-center tracking-[0.4em]" inputMode="numeric" maxLength={6} placeholder="Kode 6 digit" required
            value={em.code} onChange={(e) => setEm({ ...em, code: e.target.value.replace(/\D/g, "") })} />
        )}
        <button className="btn" disabled={!!busy}>{em.sent ? "Konfirmasi email baru" : "Kirim kode"}</button>
      </form>

      <div className="space-y-2 border-t border-sand pt-4">
        <h3 className="text-sm font-medium">Sesi</h3>
        <p className="text-xs text-stone-500">Keluarkan akunmu dari semua perangkat lain. Perangkat ini tetap masuk.</p>
        <button className="btn-ghost" disabled={!!busy} onClick={logoutAll}><LogOut size={16} /> Keluar dari semua perangkat</button>
      </div>

      <div className="space-y-2 border-t border-sand pt-4">
        <h3 className="text-sm font-medium text-red-700">Hapus akun</h3>
        <p className="text-xs text-stone-500">
          Semua aktivitas, catatan, dan pengaturanmu dihapus permanen. Unduh backup lebih dulu jika perlu.
        </p>
        <button className="btn-danger" onClick={() => setDel({ open: true, confirm: "", password: "" })}><Trash2 size={16} /> Hapus akun saya</button>
      </div>

      <ConfirmDialog open={del.open} danger busy={busy === "del"} title="Hapus akun secara permanen?"
        message={
          <span className="block space-y-2">
            <span className="block">Ketik <b>HAPUS</b> untuk melanjutkan.</span>
            <input className="input" value={del.confirm} onChange={(e) => setDel({ ...del, confirm: e.target.value })} />
            {user.has_password && (
              <input type="password" className="input" placeholder="Password" value={del.password}
                onChange={(e) => setDel({ ...del, password: e.target.value })} />
            )}
          </span>
        }
        confirmLabel="Hapus akun" onConfirm={deleteAccount} onCancel={() => setDel({ ...del, open: false })} />
    </div>
  );
}