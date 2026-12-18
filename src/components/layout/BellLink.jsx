import { Link } from "react-router-dom";
import { Bell } from "lucide-react";
import UnreadBadge from "../common/UnreadBadge";

export default function BellLink() {
  return (
    <Link to="/notifications" aria-label="Notifikasi" className="icon-btn relative">
      <Bell size={18} />
      <UnreadBadge floating />
    </Link>
  );
}