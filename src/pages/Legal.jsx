import { Link } from "react-router-dom";
import Logo from "../components/common/Logo";

const PRIVACY = [
  ["Data yang kami simpan", "Nama, email, password (disimpan sebagai hash), nomor WhatsApp jika kamu menambahkannya, serta isi jurnal, catatan, proyek, dan pengaturanmu."],
  ["Untuk apa", "Menjalankan aplikasi, mengirim kode verifikasi dan pengingat yang kamu aktifkan, serta menyusun ringkasan dengan AI atas permintaanmu."],
  ["Pihak ketiga", "Teks yang kamu minta diproses AI dikirim ke Google (Gemini). Email dikirim lewat penyedia SMTP, dan WhatsApp lewat penyedia gateway. Database berada di Neon."],
  ["Berbagi", "Isi jurnal pribadimu tidak dibagikan ke pengguna lain. Di ruang Together, hanya isi yang kamu tulis di ruang itu yang terlihat anggota ruang."],
  ["Kendali atas datamu", "Kamu bisa mengunduh data (Akun, Backup data), mengganti email, keluar dari semua perangkat, dan menghapus akun beserta seluruh datanya kapan saja."],
  ["Keamanan", "Koneksi memakai HTTPS. Tidak ada sistem yang sepenuhnya kebal, jadi gunakan password yang kuat dan unik."],
  ["Kontak", "[ISI: alamat email kontak pengelola]"],
];
const TERMS = [
  ["Penggunaan", "Tallynote disediakan untuk mencatat dan mengelola aktivitas. Gunakan secara wajar dan jangan menyalahgunakan layanan, termasuk mengirim pesan spam lewat fitur kolaborasi."],
  ["Akunmu", "Kamu bertanggung jawab atas keamanan akun dan atas isi yang kamu simpan atau bagikan."],
  ["Hasil AI", "Hasil AI bisa keliru. Periksa kembali sebelum dipakai untuk hal penting."],
  ["Notifikasi", "Pesan WhatsApp dan email hanya dikirim sesuai pengaturan yang kamu aktifkan, ke nomor yang sudah kamu verifikasi."],
  ["Ketersediaan", "Layanan diberikan apa adanya dan bisa berubah atau terhenti sewaktu-waktu. Simpan salinan data pentingmu lewat fitur backup."],
  ["Kontak", "[ISI: alamat email kontak pengelola]"],
];

export default function Legal({ kind }) {
  const privacy = kind === "privacy";
  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-10">
      <Logo size="auth" />
      <h1 className="page-title">{privacy ? "Kebijakan Privasi" : "Syarat Layanan"}</h1>
      <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">
        Ini draf awal. Lengkapi bagian bertanda [ISI] dan tinjau bersama ahli hukum sebelum aplikasi dibuka untuk umum.
      </p>
      {(privacy ? PRIVACY : TERMS).map(([h, t]) => (
        <section key={h}><h2 className="font-semibold">{h}</h2><p className="mt-1 text-sm leading-relaxed text-stone-700">{t}</p></section>
      ))}
      <Link to="/" className="inline-block text-sm text-primary-700 underline">Kembali</Link>
    </div>
  );
}