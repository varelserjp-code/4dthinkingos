import React, { useMemo } from "react";
import type { TopicItem } from "../../types";
import { detectSuggestions } from "../../utils/suggestion-engine";
import type { Suggestion, SuggestionKind } from "../../utils/suggestion-engine";

const KIND_STYLES: Record<SuggestionKind, { label: string; color: string }> = {
  "merge-candidate": { label: "統合候補", color: "text-red-400" },
  "similar-name": { label: "類似名", color: "text-yellow-400" },
  "similar-tags": { label: "共通タグ", color: "text-purple-400" },
  "link-candidate": { label: "関連候補", color: "text-blue-400" },
  "orphan": { label: "孤立", color: "text-orange-400" },
};

export function SuggestionPanel({
  topics,
  onNavigateNode,
  lang,
}: {
  topics: TopicItem[];
  onNavigateNode: (topicId: string, nodeId: string | null) => void;
  lang: "ja" | "en";
}) {
  const suggestions = useMemo(() => detectSuggestions(topics, 30), [topics]);

  if (suggestions.length === 0) {
    return (
      <div className="text-[8px] text-white/25 text-center py-2">
        {lang === "ja" ? "提案なし" : "No suggestions"}
      </div>
    );
  }

  return (
    <div className="space-y-0.5">
      <div className="text-[7px] text-white/25 mb-1">{suggestions.length} {lang === "ja" ? "件の提案" : "suggestions"}</div>
      {suggestions.map((s, i) => {
        const style = KIND_STYLES[s.kind];
        return (
          <div
            key={i}
            className="rounded-md border border-white/5 bg-black/20 px-1.5 py-1 hover:bg-white/[0.03] transition-colors"
          >
            <div className="flex items-center gap-1.5">
              <span className={`text-[7px] ${style.color}`}>{style.label}</span>
              <span className="text-[7px] text-white/20">{(s.score * 100).toFixed(0)}%</span>
            </div>
            <div className="text-[8px] text-white/50 mt-0.5 leading-tight">{s.message}</div>
            <div className="flex gap-1 mt-0.5">
              <button
                onClick={() => onNavigateNode(s.topicIdA, s.nodeIdA)}
                className="text-[7px] text-blue-400/60 hover:text-blue-300"
              >
                node A
              </button>
              {s.nodeIdB && s.topicIdB && (
                <button
                  onClick={() => onNavigateNode(s.topicIdB!, s.nodeIdB!)}
                  className="text-[7px] text-blue-400/60 hover:text-blue-300"
                >
                  node B
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
