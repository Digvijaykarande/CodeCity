import { Dropdown, Switch } from "./ui.jsx";
import { DISTRICTS } from "../constants/districts.js";
import { LANGUAGE } from "../../features/city/themes/index.js";

const HEIGHT = { loc: ["Lines of code", "Taller means a longer file"], functions: ["Functions", "Taller means more functions"], classes: ["Classes", "Taller means more classes"], dependencies: ["Imports", "Taller means it uses more files"], complexity: ["Complexity", "Taller means more branches and loops"] };
const COLOUR = { district: ["District", "Which part of the app"], language: ["Language", "File type"], complexity: ["Complexity", "Spot difficult code"], activity: ["Activity", "Recent changes (click Show activity)"], compare: ["Compare", "Two commits (use the Time tab)"] };

export default function ViewPanel({ settings, set }) {
  return (
    <div className="space-y-4">
      <Dropdown label="What should height show?" value={settings.metric} options={HEIGHT} onChange={(v) => set("metric", v)} />
      <Dropdown label="What should colour show?" value={settings.colorMode} options={COLOUR} onChange={(v) => set("colorMode", v)} />
      <Switch label="Night mode" checked={settings.theme === "night"} onChange={(v) => set("theme", v ? "night" : "day")} />
      <Switch label="Show all connections" checked={settings.showAll} onChange={(v) => set("showAll", v)} />
      <Switch label="High quality graphics" checked={settings.quality} onChange={(v) => set("quality", v)} />
      <div className="space-y-1 rounded-xl bg-white/5 p-3 text-xs text-slate-300">
        <p>Each building is a file. Click one to read it.</p>
        <p><span className="text-yellow-300">Yellow arcs</span>: files it uses</p>
        <p><span className="text-teal-300">Cyan arcs</span>: files that use it</p>
        <p><span className="text-red-400">Red orb</span>: hotspot to review</p>
        <p>Drag to rotate, scroll to zoom.</p>
      </div>
    </div>
  );
}

export function Legend({ mode }) {
  const items = {
    district: Object.values(DISTRICTS).map((d) => [d.label, d.color]),
    language: Object.entries(LANGUAGE),
    complexity: [["Simple", "#7f93ab"], ["Medium", "#f08c2e"], ["High", "#e0453a"]],
    activity: [["Last 5 commits", "#ffe45c"], ["Earlier", "#f08c2e"], ["Quiet", "#46536a"]],
    compare: [["Added", "#3ddc84"], ["Changed", "#ffd23f"], ["Removed", "#ff4d4d"], ["Same", "#46536a"]],
  }[mode];
  return (
    <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 rounded-2xl bg-slate-950/75 px-4 py-1.5 text-xs">
      {items.map(([label, color]) => (
        <span key={label} className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />{label}</span>
      ))}
    </div>
  );
}
