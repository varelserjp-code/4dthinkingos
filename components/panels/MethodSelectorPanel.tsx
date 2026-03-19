import React from "react";
import type { ManagementMethod } from "../../types";
import { BUILTIN_METHODS } from "../../constants/builtin-methods";
import { Section } from "../ui/Section";

const CATEGORY_LABELS: Record<string, { ja: string; en: string }> = {
  standard: { ja: "標準", en: "Standard" },
  library: { ja: "図書館", en: "Library" },
  pkm: { ja: "PKM", en: "PKM" },
  task: { ja: "タスク", en: "Task" },
  research: { ja: "研究", en: "Research" },
  assessment: { ja: "評価", en: "Assessment" },
  custom: { ja: "カスタム", en: "Custom" },
};

export function MethodSelectorPanel({
  lang,
  activeMethods,
  onToggleMethod,
}: {
  lang?: "ja" | "en";
  activeMethods: string[];
  onToggleMethod: (methodId: string) => void;
}) {
  const l = lang || "ja";
  const activeSet = new Set(activeMethods);

  // Group by category
  const grouped = new Map<string, ManagementMethod[]>();
  BUILTIN_METHODS.forEach((m) => {
    const list = grouped.get(m.category) || [];
    list.push(m);
    grouped.set(m.category, list);
  });

  return (
    <Section title={l === "ja" ? "管理法" : "Methods"} defaultOpen={false}>
      <div className="space-y-1.5">
        {Array.from(grouped.entries()).map(([category, methods]) => (
          <div key={category}>
            <div className="text-[7px] uppercase tracking-wider text-white/25 mb-0.5">
              {CATEGORY_LABELS[category]?.[l] || category}
            </div>
            {methods.map((method) => {
              const isActive = activeSet.has(method.id);
              return (
                <label
                  key={method.id}
                  className="flex items-start gap-1.5 cursor-pointer rounded-md px-1 py-0.5 hover:bg-white/[0.04] transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={() => onToggleMethod(method.id)}
                    className="mt-0.5 accent-blue-400"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-[9px] text-white/70">{method.name[l]}</div>
                    <div className="text-[7px] text-white/30 truncate">{method.description[l]}</div>
                  </div>
                </label>
              );
            })}
          </div>
        ))}
      </div>
      <div className="mt-1.5 text-[7px] text-white/20">
        {l === "ja" ? `${activeMethods.length} 個アクティブ` : `${activeMethods.length} active`}
      </div>
    </Section>
  );
}
