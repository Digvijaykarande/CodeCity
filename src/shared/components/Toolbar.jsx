import { METRICS } from "../../features/analysis/metrics/index.js";

export default function Toolbar({ settings, onChange }) {
  const select = (key, label, options) => (
    <label className="flex items-center gap-1">
      {label}
      <select className="rounded bg-slate-800 px-1 py-1" value={settings[key]} onChange={(e) => onChange({ ...settings, [key]: e.target.value })}>
        {Object.entries(options).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
    </label>
  );
  const toggle = (key, label) => (
    <label className="flex cursor-pointer items-center gap-1">
      <input type="checkbox" checked={settings[key]} onChange={(e) => onChange({ ...settings, [key]: e.target.checked })} />
      {label}
    </label>
  );

  return (
    <div className="absolute bottom-4 left-4 z-20 flex max-w-[60vw] flex-wrap gap-3 rounded-lg bg-slate-900/95 p-3 text-sm text-slate-100">
      {select("metric", "Height", METRICS)}
      {select("colorMode", "Colour", { district: "District", language: "Language", complexity: "Complexity", activity: "Activity" })}
      {select("theme", "Theme", { night: "Night", day: "Day" })}
      {toggle("showAll", "All roads")}
      {toggle("dashboard", "Health")}
    </div>
  );
}
