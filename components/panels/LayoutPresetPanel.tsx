import React from "react";
import type { LayoutPreset } from "../../types";

export interface LayoutPresetPanelProps {
  presets: LayoutPreset[];
  currentSplitMode: string;
  currentPanes: { view: string }[];
  onSavePreset: (label: string) => void;
  onDeletePreset: (id: string) => void;
  onApplyPreset: (preset: LayoutPreset) => void;
  lang?: "ja" | "en";
}

const SPLIT_ICONS: Record<string, string> = {
  single: "\u25A3",
  "vertical-2": "\u25A5",
  "horizontal-2": "\u25A4",
  triple: "\u229E",
};

const VIEW_ICONS: Record<string, string> = {
  sphere: "\u25CE",
  workspace: "\u2B21",
  network: "\u27C1",
  mindmap: "\u2325",
  canvas2d: "\u25A7",
  folder: "\u229E",
  depth: "\u25BD",
  journal: "\u2630",
  calendar: "\uD83D\uDCC5",
  stats: "\u25A4",
  task: "\u2611",
  table: "\u229E",
  review: "\u27F3",
  timeline: "\u23E4",
  diff: "\u21D4",
};

const BUILTIN_IDS = new Set(["builtin-focus", "builtin-edit-ref", "builtin-research"]);

function getBuiltinPresets(lang: "ja" | "en"): LayoutPreset[] {
  return [
    {
      id: "builtin-focus",
      label: lang === "ja" ? "\u96C6\u4E2D\u7DE8\u96C6" : "Focus",
      splitMode: "single",
      panes: [{ view: "sphere" }],
    },
    {
      id: "builtin-edit-ref",
      label: lang === "ja" ? "\u7DE8\u96C6+\u53C2\u7167" : "Edit+Ref",
      splitMode: "vertical-2",
      panes: [{ view: "sphere" }, { view: "table" }],
    },
    {
      id: "builtin-research",
      label: lang === "ja" ? "\u7814\u7A76\u89B3\u6E2C" : "Research",
      splitMode: "triple",
      panes: [{ view: "sphere" }, { view: "stats" }, { view: "network" }],
    },
  ];
}

export function LayoutPresetPanel({
  presets,
  currentSplitMode,
  currentPanes,
  onSavePreset,
  onDeletePreset,
  onApplyPreset,
  lang = "ja",
}: LayoutPresetPanelProps) {
  const builtins = getBuiltinPresets(lang);
  const allPresets = [...builtins, ...presets.filter((p) => !BUILTIN_IDS.has(p.id))];

  const handleSave = () => {
    const label = lang === "ja"
      ? `\u30AB\u30B9\u30BF\u30E0 ${presets.length + 1}`
      : `Custom ${presets.length + 1}`;
    onSavePreset(label);
  };

  const panesLabel = (panes: { view: string }[]): string => {
    return panes.map((p) => VIEW_ICONS[p.view] || p.view).join(" ");
  };

  return (
    <div>
      {/* Save current button */}
      <button
        onClick={handleSave}
        style={{
          width: "100%",
          padding: "3px 6px",
          marginBottom: 6,
          fontSize: 9,
          border: "1px solid var(--tw-border, #333)",
          borderRadius: 4,
          background: "var(--tw-accent, #f59e0b)20",
          color: "var(--tw-accent, #f59e0b)",
          cursor: "pointer",
        }}
      >
        + {lang === "ja" ? "\u73FE\u5728\u306E\u30EC\u30A4\u30A2\u30A6\u30C8\u3092\u4FDD\u5B58" : "Save Current Layout"}
      </button>

      {/* Current layout info */}
      <div style={{ fontSize: 7, color: "var(--tw-text-muted, #555)", marginBottom: 6, padding: "0 2px" }}>
        {lang === "ja" ? "\u73FE\u5728" : "Current"}: {SPLIT_ICONS[currentSplitMode] || currentSplitMode} {panesLabel(currentPanes)}
      </div>

      {/* Preset list */}
      <div style={{ maxHeight: 300, overflowY: "auto" }}>
        {allPresets.map((preset) => {
          const isBuiltin = BUILTIN_IDS.has(preset.id);
          const isActive = preset.splitMode === currentSplitMode
            && preset.panes.length === currentPanes.length
            && preset.panes.every((p, i) => currentPanes[i]?.view === p.view);

          return (
            <div
              key={preset.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 4,
                padding: "3px 4px",
                marginBottom: 2,
                borderRadius: 3,
                background: isActive ? "var(--tw-accent, #f59e0b)15" : "var(--tw-bg-card, #1e1e30)",
                border: isActive ? "1px solid var(--tw-accent, #f59e0b)40" : "1px solid transparent",
                fontSize: 9,
              }}
            >
              {/* Split mode icon */}
              <span
                style={{
                  flexShrink: 0,
                  width: 14,
                  textAlign: "center",
                  fontSize: 11,
                  color: isBuiltin ? "var(--tw-accent, #f59e0b)" : "var(--tw-text-dim, #888)",
                }}
              >
                {SPLIT_ICONS[preset.splitMode] || "\u25A1"}
              </span>

              {/* Label + panes summary */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  color: "var(--tw-text, #ccc)",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}>
                  {preset.label}
                  {isBuiltin && (
                    <span style={{ fontSize: 7, marginLeft: 3, color: "var(--tw-text-muted, #555)" }}>
                      built-in
                    </span>
                  )}
                </div>
                <div style={{ fontSize: 7, color: "var(--tw-text-muted, #555)" }}>
                  {panesLabel(preset.panes)}
                </div>
              </div>

              {/* Apply button */}
              <button
                onClick={() => onApplyPreset(preset)}
                style={{
                  flexShrink: 0,
                  padding: "1px 4px",
                  fontSize: 8,
                  border: "1px solid var(--tw-border, #333)",
                  borderRadius: 3,
                  background: "transparent",
                  color: "var(--tw-text-dim, #888)",
                  cursor: "pointer",
                }}
                title={lang === "ja" ? "\u9069\u7528" : "Apply"}
              >
                {lang === "ja" ? "\u9069\u7528" : "Apply"}
              </button>

              {/* Delete button (only custom) */}
              {!isBuiltin && (
                <button
                  onClick={() => onDeletePreset(preset.id)}
                  style={{
                    flexShrink: 0,
                    width: 16,
                    height: 16,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 9,
                    border: "none",
                    background: "transparent",
                    color: "var(--tw-text-muted, #555)",
                    cursor: "pointer",
                    borderRadius: 2,
                  }}
                  title={lang === "ja" ? "\u524A\u9664" : "Delete"}
                >
                  ×
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Count */}
      <div style={{ marginTop: 4, fontSize: 7, textAlign: "right", color: "var(--tw-text-muted, #555)" }}>
        {allPresets.length} {lang === "ja" ? "\u30D7\u30EA\u30BB\u30C3\u30C8" : "presets"}
      </div>
    </div>
  );
}
