import { useMemo, useState } from "react";
import CityScene from "../features/city/components/CityScene.jsx";
import FilePanel from "../features/explorer/FilePanel.jsx";
import SearchBox from "../features/search/SearchBox.jsx";
import TimePanel from "../features/history/TimePanel.jsx";
import InsightsPanel from "../features/insights/InsightsPanel.jsx";
import RepoForm from "../features/github/RepoForm.jsx";
import Dashboard from "../features/dashboard/Dashboard.jsx";
import ViewPanel, { Legend } from "../shared/components/ViewPanel.jsx";
import { Button } from "../shared/components/ui.jsx";
import { buildCity } from "../features/city/layout/index.js";
import { decorate } from "../features/analysis/metrics/index.js";
import { sampleFiles } from "../data/sampleRepo.js";

export default function App() {
  const [files, setFiles] = useState(sampleFiles);
  const [settings, setSettings] = useState({ metric: "loc", colorMode: "district", theme: "night", showAll: false, quality: window.matchMedia("(min-width: 768px)").matches });
  const [tab, setTab] = useState("View");
  const [selectedPath, setSelectedPath] = useState(null);
  const [focus, setFocus] = useState(null);
  const [activity, setActivity] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [welcome, setWelcome] = useState(true);
  const [menu, setMenu] = useState(false); // phone only: side menu
  const [more, setMore] = useState(false); // phone only: search and token
  const set = (key, value) => setSettings((s) => ({ ...s, [key]: value }));

  const [source, setSource] = useState(null);
  const repoKey = source ? `${source.repo.owner}/${source.repo.repo}` : "sample";
  const show = (next, mode) => { setSelectedPath(null); setFocus(null); setActivity(null); setFiles(next); setWelcome(false); setMenu(false); set("colorMode", mode); };

  const layout = useMemo(() => buildCity(files), [files]);
  const buildings = useMemo(() => decorate(layout.buildings, settings.metric, settings.colorMode, activity), [layout, settings.metric, settings.colorMode, activity]);
  const city = useMemo(() => ({ ...layout, buildings }), [layout, buildings]);
  const selected = buildings.find((b) => b.path === selectedPath);
  const flyTo = (b) => { setMenu(false); setMore(false); setSelectedPath(b.path); setFocus({ ...b }); };

  return (
    <main className="flex h-dvh flex-col bg-slate-950 text-slate-100">
      <header className="z-30 flex flex-wrap items-center gap-2 border-b border-white/10 px-3 py-2 md:gap-4 md:px-4">
        <Button variant="ghost" className="md:hidden" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>☰</Button>
        <h1 className="bg-linear-to-r from-sky-300 to-indigo-400 bg-clip-text text-xl font-bold text-transparent md:text-2xl">CodeCity</h1>
        <Button variant="ghost" className="ml-auto md:hidden" aria-expanded={more} onClick={() => setMore(!more)}>{more ? "Less" : "Search & more"}</Button>
        <RepoForm
          more={more}
          onLoad={(next, repo, token) => { show(next, "district"); setSource({ repo, token }); }}
          onActivity={(next) => { setActivity(next); set("colorMode", "activity"); }}
        />
        <div className={`${more ? "block" : "hidden"} w-full md:block md:w-64`}>
          <SearchBox buildings={buildings} onPick={flyTo} />
        </div>
      </header>
      <div className="relative flex min-h-0 flex-1 flex-col md:flex-row">
        {menu && <button aria-label="Close menu" className="absolute inset-0 z-10 bg-black/50 md:hidden" onClick={() => setMenu(false)} />}
        <nav className={`${menu ? "block" : "hidden"} absolute inset-y-0 left-0 z-20 w-72 max-w-[85%] overflow-auto border-r border-white/10 bg-slate-950 p-3 text-sm md:static md:block md:w-56 md:shrink-0 lg:w-64`}>
          <div className="mb-4 grid grid-cols-2 gap-1">
            {["View", "Health", "Time", "Insights"].map((name) => (
              <Button key={name} variant={tab === name ? "primary" : "ghost"} onClick={() => setTab(name)}>{name}</Button>
            ))}
          </div>
          {tab === "View" && <ViewPanel settings={settings} set={set} />}
          {tab === "Health" && <Dashboard buildings={buildings} onPick={flyTo} />}
          <div hidden={tab !== "Time"}><TimePanel key={repoKey} source={source} onShow={show} /></div>
          <div hidden={tab !== "Insights"}><InsightsPanel key={repoKey} buildings={buildings} onPick={flyTo} /></div>
        </nav>
        <section className="relative min-h-0 min-w-0 flex-1">
          <CityScene city={city} themeName={settings.theme} quality={settings.quality} showAll={settings.showAll} focus={focus} selected={selected}
            onSelect={(b) => setSelectedPath(b?.path ?? null)} onHover={setHovered} />
          <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-col items-center gap-2">
            {hovered && <p className="rounded-lg bg-slate-950/85 px-3 py-1 text-sm break-all">{hovered.path} ({hovered.loc} lines)</p>}
            <Legend mode={settings.colorMode} />
          </div>
          {welcome && (
            <div className="absolute left-1/2 top-4 w-80 max-w-[calc(100%-1.5rem)] -translate-x-1/2 rounded-2xl border border-white/10 bg-slate-950/90 p-4 text-sm shadow-2xl">
              <h2 className="mb-1 text-base font-semibold">Your code, as a city</h2>
              <p className="mb-3 text-slate-300">This is sample data. Paste a public GitHub link above and press Build city, then click any building.</p>
              <Button onClick={() => setWelcome(false)}>Explore the sample</Button>
            </div>
          )}
        </section>
        {selected && <FilePanel file={selected} onClose={() => setSelectedPath(null)} />}
      </div>
    </main>
  );
}
