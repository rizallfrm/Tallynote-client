import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import PillTabs from "../common/PillTabs";
import { activeTab } from "../../config/nav";
import { EASE } from "../../lib/motion";

export default function TabsLayout({ tabs, id }) {
  const { pathname } = useLocation();
  const nav = useNavigate();
  const items = tabs.map((t) => ({ key: t.to, label: t.label }));

  return (
    <div className="space-y-5">
      <div className="no-print flex justify-center">
        <PillTabs id={id} tabs={items} value={activeTab(tabs, pathname)} onChange={nav} />
      </div>
      <motion.div key={pathname} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2, ease: EASE }}>
        <Outlet />
      </motion.div>
    </div>
  );
}