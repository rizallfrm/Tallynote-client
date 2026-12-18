import { useEffect, useSyncExternalStore } from "react";
import api from "../api/axios";

let count = 0;
let users = 0;
let timer = null;
const subs = new Set();
const emit = () => subs.forEach((f) => f());

async function load() {
  if (document.hidden) return;
  try { count = (await api.get("/app-notifications/count")).data.unread; emit(); } catch { /* abaikan */ }
}
function start() {
  if (timer) return;
  load();
  timer = setInterval(load, 120000);
  document.addEventListener("visibilitychange", load);
  window.addEventListener("notifications-changed", load);
}
function stop() {
  clearInterval(timer);
  timer = null;
  count = 0;
  document.removeEventListener("visibilitychange", load);
  window.removeEventListener("notifications-changed", load);
}

export default function useUnread() {
  useEffect(() => {
    users++;
    start();
    return () => { users--; if (users === 0) stop(); };
  }, []);
  return useSyncExternalStore(
    (cb) => { subs.add(cb); return () => subs.delete(cb); },
    () => count
  );
}