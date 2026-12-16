import { useEffect, useState } from "react";
import api from "../api/axios";

export default function useUnread() {
  const [n, setN] = useState(0);
  useEffect(() => {
    let alive = true;
    const load = () => {
      if (document.hidden) return; // tab tersembunyi tidak menyentuh database
      api.get("/app-notifications/count").then((r) => alive && setN(r.data.unread)).catch(() => {});
    };
    load();
    const id = setInterval(load, 120000);
    document.addEventListener("visibilitychange", load);
    window.addEventListener("notifications-changed", load);
    return () => {
      alive = false;
      clearInterval(id);
      document.removeEventListener("visibilitychange", load);
      window.removeEventListener("notifications-changed", load);
    };
  }, []);
  return n;
}