import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle } from "lucide-react";
import useLockScroll from "../../hooks/useLockScroll";
import { EASE } from "../../lib/motion";

export default function ConfirmDialog({
  open, title, message, confirmLabel = "Ya, lanjutkan", danger = false, busy = false, onConfirm, onCancel,
}) {
  useLockScroll(open);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && !busy && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, busy, onCancel]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div data-lenis-prevent
          className="fixed inset-0 z-50 flex items-end justify-center bg-stone-900/40 p-4 backdrop-blur-sm sm:items-center"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onMouseDown={() => !busy && onCancel()}>
          <motion.div role="dialog" aria-modal="true" aria-labelledby="confirm-title"
            initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }} transition={{ duration: 0.2, ease: EASE }}
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
            onMouseDown={(e) => e.stopPropagation()}>
            <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-full ${
              danger ? "bg-red-50 text-red-600" : "bg-primary-100 text-primary-700"}`}>
              <AlertTriangle size={20} />
            </div>
            <h2 id="confirm-title" className="text-lg font-semibold">{title}</h2>
            <div className="mt-1 text-sm text-stone-600">{message}</div>
            <div className="mt-5 flex justify-end gap-2">
              <button className="btn-ghost" onClick={onCancel} disabled={busy}>Batal</button>
              <button className={danger ? "btn-destructive" : "btn"} onClick={onConfirm} disabled={busy}>
                {busy ? "Memproses..." : confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}