import { useState } from "react";
import { findCycles, findDead, detectArchitecture } from "./index.js";
import { explain } from "../ai/index.js";
import { Button } from "../../shared/components/ui.jsx";

const download = (name, href) => Object.assign(document.createElement("a"), { download: name, href }).click();

export default function InsightsPanel({ buildings, onPick }) {
  const [key, setKey] = useState(""); // memory only, never saved
  const [summary, setSummary] = useState("");
  const [busy, setBusy] = useState(false);
  const cycles = findCycles(buildings);
  const dead = findDead(buildings);
  const patterns = detectArchitecture(buildings).join(", ") || "No clear pattern";

  async function ask() {
    setBusy(true);
    try { setSummary(await explain(buildings, key.trim())); } catch (err) { setSummary(err.message); }
    setBusy(false);
  }
  function report() {
    const list = (items) => items.map((i) => `- ${i}`).join("\n") || "- None found";
    const text = `# CodeCity report\n\nFiles: ${buildings.length}\nArchitecture: ${patterns}\n\n## Circular dependencies\n${list(cycles.map((c) => c.join(" -> ")))}\n\n## Possibly unused files\n${list(dead.map((f) => f.path))}\n\n## AI summary\n${summary || "Not generated"}\n`;
    download("codecity-report.md", URL.createObjectURL(new Blob([text], { type: "text/markdown" })));
  }
  const link = (b, text = b.path) => (
    <button key={text} onClick={() => onPick(b)} className="block w-full cursor-pointer text-left text-xs break-all hover:underline">{text}</button>
  );

  return (
    <div className="space-y-3">
      <div><h3 className="font-semibold">Architecture (estimate)</h3><p>{patterns}</p></div>
      <div>
        <h3 className="font-semibold">Circular dependencies: {cycles.length}</h3>
        {cycles.slice(0, 5).map((c) => link(buildings.find((b) => b.path === c[0]), c.map((p) => p.split("/").pop()).join(" → ")))}
      </div>
      <div>
        <h3 className="font-semibold">Possibly unused: {dead.length}</h3>
        {dead.slice(0, 8).map((b) => link(b))}
      </div>
      <div className="space-y-2">
        <h3 className="font-semibold">AI explanation</h3>
        <input type="password" autoComplete="off" value={key} onChange={(e) => setKey(e.target.value)} placeholder="Your Groq API key" aria-label="Groq API key" className="w-full rounded-lg border border-white/15 bg-slate-900 px-2 py-1" />
        <p className="text-xs text-slate-400">Sends file paths and function names to Groq, not source code.</p>
        <Button onClick={ask} disabled={busy || !key}>{busy ? "Thinking..." : "Explain this codebase"}</Button>
        <p className="text-xs whitespace-pre-wrap">{summary}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="ghost" onClick={() => download("codecity.png", document.querySelector("canvas").toDataURL())}>Screenshot</Button>
        <Button variant="ghost" onClick={report}>Report</Button>
        <Button variant="ghost" onClick={() => navigator.clipboard.writeText(location.href)}>Copy link</Button>
      </div>
    </div>
  );
}
