import { motion } from "motion/react";

export default function PillTabs({ tabs, value, onChange, id = "pill", className = "" }) {
  return (
    <div role="tablist" className={`no-scrollbar flex w-fit max-w-full gap-1 overflow-x-auto rounded-xl bg-sand/60 p-1 ${className}`}>
      {tabs.map((t) => {
        const on = value === t.key;
        return (
          <button
            key={t.key} role="tab" aria-selected={on} onClick={() => onChange(t.key)}
            className={`relative shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              on ? "text-primary-800" : "text-stone-500 hover:text-stone-800"}`}
          >
            {on && (
              <motion.span layoutId={`pill-${id}`} className="absolute inset-0 rounded-lg bg-white shadow-sm"
                transition={{ type: "spring", stiffness: 500, damping: 40 }} />
            )}
            <span className="relative">{t.label}</span>
          </button>
        );
      })}
    </div>
  );
}