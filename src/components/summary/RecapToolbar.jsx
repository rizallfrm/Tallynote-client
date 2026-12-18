import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import ExportMenu from "../common/ExportMenu";
import RangeTabs from "./RangeTabs";
import { shiftDate, today } from "../../utils/format";

export default function RecapToolbar({
  range, onRange, date, onDate, period, canExport, onExcel, onCsv, onPdf, onCopy,
}) {
  const input = useRef(null);
  const openPicker = () => {
    const el = input.current;
    if (!el) return;
    try { el.showPicker(); } catch { el.focus(); el.click(); }
  };

  return (
    <div className="no-print space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <RangeTabs value={range} onChange={onRange} />
        <ExportMenu disabled={!canExport} onExcel={onExcel} onCsv={onCsv} onPdf={onPdf} onCopy={onCopy} />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-1 sm:justify-start">
        <button type="button" className="icon-btn" aria-label="Sebelumnya" onClick={() => onDate(shiftDate(range, date, -1))}>
          <ChevronLeft size={18} />
        </button>
        <button type="button" onClick={openPicker}
          className="relative min-w-44 rounded-xl px-3 py-1.5 text-center font-medium text-primary-800 transition hover:bg-primary-50">
          {period}
          <input ref={input} type="date" value={date} tabIndex={-1} aria-hidden
            onChange={(e) => e.target.value && onDate(e.target.value)}
            className="pointer-events-none absolute inset-0 opacity-0" />
        </button>
        <button type="button" className="icon-btn" aria-label="Berikutnya" onClick={() => onDate(shiftDate(range, date, 1))}>
          <ChevronRight size={18} />
        </button>
        {date !== today() && (
          <button type="button" className="ml-1 text-sm text-primary-700 underline" onClick={() => onDate(today())}>Hari ini</button>
        )}
      </div>
    </div>
  );
}