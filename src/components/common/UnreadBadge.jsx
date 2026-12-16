import useUnread from "../../hooks/useUnread";

export default function UnreadBadge({ floating = false }) {
  const n = useUnread();
  if (!n) return null;
  return (
    <span className={`rounded-full bg-red-600 px-1.5 text-[10px] font-semibold leading-4 text-white ${floating ? "absolute -right-1 -top-1" : "ml-auto"}`}>
      {n > 99 ? "99+" : n}
    </span>
  );
}