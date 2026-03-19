import React from "react";

export function Button({ children, active = false, onClick, className = "", danger = false }: { children: React.ReactNode; active?: boolean; onClick?: () => void; className?: string; danger?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center justify-center rounded-md border px-1.5 py-[4px] text-[9px] leading-none transition ${className}`}
      style={danger
        ? { borderColor: "var(--tw-border)", background: "var(--tw-bg-input)", color: "var(--tw-text)" }
        : active
        ? { borderColor: "var(--tw-accent)", background: "var(--tw-accent)", color: "#fff" }
        : { borderColor: "var(--tw-border)", background: "var(--tw-bg-card)", color: "var(--tw-text-dim)" }
      }
    >
      {children}
    </button>
  );
}
