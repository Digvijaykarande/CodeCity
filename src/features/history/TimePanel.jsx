import { useState } from "react";
import { listCommits, snapshot, diffFiles } from "./index.js";
import { Button } from "../../shared/components/ui.jsx";

export default function TimePanel({ source, onShow }) {
  const [commits, setCommits] = useState([]);
  const [from, setFrom] = useState(0);
  const [to, setTo] = useState(0);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  if (!source) return <p>Load a GitHub repo to travel through its history.</p>;
  const { repo, token } = source;

  async function run(task) {
    setBusy(true);
    setStatus("Loading...");
    try { setStatus((await task()) ?? ""); } catch (err) { setStatus(err.message); }
    setBusy(false);
  }
  const load = () => run(async () => {
    const list = await listCommits(repo, token);
    setCommits(list);
    setTo(list.length - 1);
    setFrom(Math.max(0, list.length - 6));
  });
  const travel = () => run(async () => {
    onShow(await snapshot(repo, commits[to].sha, token), "district");
    return `Showing the city on ${commits[to].date}.`;
  });
  const compare = () => run(async () => {
    const before = await snapshot(repo, commits[from].sha, token);
    const result = diffFiles(before, await snapshot(repo, commits[to].sha, token));
    onShow(result, "compare");
    const count = (s) => result.filter((f) => f.status === s).length;
    return `${count("added")} added, ${count("changed")} changed, ${count("removed")} removed.`;
  });

  const slider = (label, value, set) => (
    <label className="block">
      <span className="text-xs text-slate-400">{label}</span>
      <input type="range" min="0" max={commits.length - 1} value={value} onChange={(e) => set(Number(e.target.value))} className="w-full accent-sky-400" />
      <span className="block text-xs">{commits[value].date}: {commits[value].message}</span>
    </label>
  );

  return (
    <div className="space-y-3">
      {!commits.length && <Button onClick={load} disabled={busy}>Load last 30 commits</Button>}
      {commits.length > 0 && (
        <>
          {slider("Travel to", to, setTo)}
          <Button onClick={travel} disabled={busy} className="w-full">Travel here</Button>
          {slider("Compare with", from, setFrom)}
          <Button variant="ghost" onClick={compare} disabled={busy || from === to} className="w-full">Show what changed</Button>
        </>
      )}
      <p role="status" className="text-xs text-slate-300">{status}</p>
    </div>
  );
}
