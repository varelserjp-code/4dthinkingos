import React, { useState } from "react";

export function Section({ title, defaultOpen = false, children, className = "" }: { title: string; defaultOpen?: boolean; children: React.ReactNode; className?: string }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={`mt-2 rounded-md border ${className}`} style={{ borderColor: "var(--tw-border)", background: "var(--tw-bg-card)" }}>
      <button onClick={() => setOpen((v) => !v)} className="flex w-full items-center justify-between px-2 py-1.5 text-left text-[8px] uppercase tracking-[0.12em] transition-colors" style={{ color: "var(--tw-text-dim)" }}>
        <span>{title}</span>
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" className={`transition-transform duration-150 ${open ? "rotate-90" : ""}`}>
          <polyline points="3,2 7,5 3,8" />
        </svg>
      </button>
      {open && <div className="px-2 pb-2">{children}</div>}
    </div>
  );
}
