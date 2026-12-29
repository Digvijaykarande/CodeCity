import { useState } from "react";

export function Button({ variant = "primary", className = "", ...props }) {
  const look = variant === "primary" ? "bg-linear-to-r from-sky-500 to-indigo-500 hover:brightness-110" : "border border-white/15 bg-white/5 hover:bg-white/10";
  return <button className={`cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium text-white transition focus-visible:outline-2 focus-visible:outline-sky-300 disabled:cursor-not-allowed disabled:opacity-40 ${look} ${className}`} {...props} />;
}

export function Dropdown({ label, value, options, onChange }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <p className="mb-1 text-xs text-slate-400">{label}</p>
      <Button variant="ghost" className="flex w-full justify-between" aria-expanded={open} onClick={() => setOpen(!open)}>
        {options[value][0]} <span aria-hidden>▾</span>
      </Button>
      {open && (
        <div className="absolute inset-x-0 z-30 mt-1 rounded-xl border border-white/10 bg-slate-900 p-1 shadow-2xl">
          {Object.entries(options).map(([key, [title, hint]]) => (
            <button key={key} onClick={() => { onChange(key); setOpen(false); }} className={`block w-full cursor-pointer rounded-lg px-2 py-1.5 text-left hover:bg-white/10 ${key === value ? "bg-sky-500/20" : ""}`}>
              {title}<span className="block text-xs text-slate-400">{hint}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function Switch({ label, checked, onChange }) {
  return (
    <button role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex w-full cursor-pointer items-center justify-between">
      {label}
      <span className={`h-5 w-9 rounded-full p-0.5 transition ${checked ? "bg-sky-500" : "bg-slate-700"}`}>
        <span className={`block h-4 w-4 rounded-full bg-white transition ${checked ? "translate-x-4" : ""}`} />
      </span>
    </button>
  );
}
