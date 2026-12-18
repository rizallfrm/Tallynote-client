import { useEffect } from "react";
import { getLenis } from "../components/motion/SmoothScroll";

export default function useLockScroll(locked) {
  useEffect(() => {
    if (!locked) return;
    const lenis = getLenis();
    lenis?.stop();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      lenis?.start();
      document.body.style.overflow = prev;
    };
  }, [locked]);
}