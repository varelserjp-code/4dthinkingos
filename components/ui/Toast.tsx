import React, { useEffect, useState } from "react";
import type { ToastItem } from "../../hooks/useToast";

const KIND_COLORS: Record<NonNullable<ToastItem["kind"]>, string> = {
  info: "#60a5fa",
  success: "#4ade80",
  warning: "#fbbf24",
  error: "#f87171",
};

function SingleToast({ toast }: { toast: ToastItem }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // trigger enter animation on next frame
    const raf = requestAnimationFrame(() => setVisible(true));
    // start fade-out 500ms before removal (total lifetime = 3000ms)
    const timer = setTimeout(() => setVisible(false), 2500);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, []);

  const borderColor = KIND_COLORS[toast.kind ?? "info"];

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "6px 14px",
        borderRadius: 6,
        borderLeft: `3px solid ${borderColor}`,
        background: "var(--tw-bg-panel, #1e1e2e)",
        color: "var(--tw-text, #e0e0e0)",
        fontSize: 12,
        lineHeight: "18px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.35)",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(8px)",
        transition: "opacity 0.25s ease, transform 0.25s ease",
        pointerEvents: "auto",
        maxWidth: 360,
      }}
    >
      {toast.message}
    </div>
  );
}

export function ToastContainer({ toasts }: { toasts: ToastItem[] }) {
  if (toasts.length === 0) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: 60,
        left: "50%",
        transform: "translateX(-50%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 6,
        zIndex: 9999,
        pointerEvents: "none",
      }}
    >
      {toasts.map((t) => (
        <SingleToast key={t.id} toast={t} />
      ))}
    </div>
  );
}
