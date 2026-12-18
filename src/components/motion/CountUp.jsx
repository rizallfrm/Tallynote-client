import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export default function CountUp({ value, suffix = "", duration = 0.9, className = "" }) {
  const ref = useRef(null);
  const prev = useRef(0);
  const numeric = typeof value === "number" && Number.isFinite(value);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || !numeric) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        el.textContent = `${value}${suffix}`;
        prev.current = value;
        return;
      }
      const o = { v: prev.current };
      gsap.to(o, {
        v: value, duration, ease: "power2.out",
        onUpdate: () => { el.textContent = `${Math.round(o.v)}${suffix}`; },
        onComplete: () => { prev.current = value; },
      });
    },
    { dependencies: [value, suffix], scope: ref }
  );

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {numeric ? `0${suffix}` : value ?? "–"}
    </span>
  );
}