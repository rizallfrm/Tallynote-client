import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import AuthShell from "../components/layout/AutoShell";
import { useToast } from "../context/ToastContext";
import { errMsg } from "../utils/format";

export default function ForgotPassword() {
  const nav = useNavigate();
  const toast = useToast();
  const [step, setStep] = useState(1);
  const [f, setF] = useState({ email: "", code: "", new_password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const run = (fn) => async (e) => {
    e.preventDefault();
    setBusy(true); setError("");
    try { await fn(); } catch (err) { setError(errMsg(err)); } finally { setBusy(false); }
  };

  const send = run(async () => {
    await api.post("/auth/forgot", { email: f.email });
    setStep(2);
    toast.success("Jika email terdaftar, kode sudah dikirim");
  });
  const reset = run(async () => {
    await api.post("/auth/reset", f);
    toast.success("Password diperbarui. Silakan masuk.");
    nav("/login", { replace: true });
  });

  return (
    <AuthShell
      title="Lupa password"
      subtitle={step === 1 ? "Kami kirim kode 6 digit ke emailmu." : "Masukkan kode dan password barumu."}
      footer={<Link to="/login" className="font-medium text-primary-700 underline">Kembali ke halaman masuk</Link>}
    >
      <form onSubmit={step === 1 ? send : reset} className="space-y-4">
        {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
        <div>
          <label className="label">Email</label>
          <input type="email" className="input" required value={f.email} onChange={set("email")} disabled={step === 2} />
        </div>
        {step === 2 && (
          <>
            <div>
              <label className="label">Kode dari email</label>
              <input className="input text-center text-xl tracking-[0.4em]" inputMode="numeric" maxLength={6} required
                value={f.code} onChange={(e) => setF({ ...f, code: e.target.value.replace(/\D/g, "") })} />
            </div>
            <div>
              <label className="label">Password baru (min. 6 karakter)</label>
              <input type="password" className="input" required minLength={6} autoComplete="new-password"
                value={f.new_password} onChange={set("new_password")} />
            </div>
          </>
        )}
        <button className="btn w-full" disabled={busy}>{busy ? "Memproses..." : step === 1 ? "Kirim kode" : "Simpan password baru"}</button>
        {step === 2 && (
          <button type="button" className="w-full text-sm text-primary-700 underline" onClick={send}>Kirim ulang kode</button>
        )}
      </form>
    </AuthShell>
  );
}