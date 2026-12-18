import PillTabs from "../common/PillTabs";

const TABS = [
  { key: "daily", label: "Harian" },
  { key: "weekly", label: "Mingguan" },
  { key: "monthly", label: "Bulanan" },
];

export default function RangeTabs({ value, onChange }) {
  return <PillTabs id="range" tabs={TABS} value={value} onChange={onChange} />;
}