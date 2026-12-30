import { DISTRICTS } from "../../shared/constants/districts.js";

export default function FilePanel({ file, onClose }) {
  return (
    <aside className="flex h-1/2 w-full min-w-0 shrink-0 flex-col border-t border-white/10 p-3 text-sm md:h-auto md:w-72 md:border-l md:border-t-0 lg:w-96 lg:p-4">
      <div className="flex justify-between gap-2">
        <h2 className="text-base font-semibold break-all">{file.path.split("/").pop()}</h2>
        <button className="cursor-pointer" onClick={onClose}>Close</button>
      </div>
      <p className="break-all opacity-70">{file.path}</p>
      <p className="mt-2">
        {DISTRICTS[file.district].label} district, {file.loc} lines, {file.functions} functions
      </p>
      <p className="mt-2 font-semibold">Imports</p>
      <div className="max-h-14 md:max-h-24 shrink-0 overflow-auto break-all">
        {file.imports.length ? file.imports.map((i) => <p key={i}>{i}</p>) : <p>None</p>}
      </div>
      <p className="mt-2 font-semibold">Source</p>
      <pre className="min-h-0 flex-1 overflow-auto rounded bg-black/40 p-2 text-xs">
        {file.text ?? "Load a GitHub repo to see source code."}
      </pre>
    </aside>
  );
}
