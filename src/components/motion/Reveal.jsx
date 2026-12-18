import { motion } from "motion/react";
import { EASE, fadeUp, stagger } from "../../lib/motion";

// anak-anak <Item> masuk bertahap saat Stagger muncul
export function Stagger({ children, className, gap = 0.06, as = "div" }) {
  const M = motion[as];
  return (
    <M className={className} variants={stagger(gap)} initial="hidden" animate="show">
      {children}
    </M>
  );
}

export function Item({ children, className, as = "div" }) {
  const M = motion[as];
  return <M className={className} variants={fadeUp}>{children}</M>;
}

// muncul saat masuk layar (sekali)
export function InView({ children, className, delay = 0 }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}