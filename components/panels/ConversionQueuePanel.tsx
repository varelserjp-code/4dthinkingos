import React, { useState } from "react";
import type { ConversionItem, TopicItem } from "../../types";
import { Button } from "../ui/Button";
import { Select } from "../ui/Select";

const STATUSES = ["pending", "review", "ready", "hold", "done", "cancelled"] as const;
type Status = ConversionItem["status"];

const STATUS_LABELS: Record<Status, Record<"ja" | "en", string>> = {
  pending: { ja: "未処理", en: "Pending" },
  review: { ja: "レビュー", en: "Review" },
  ready: { ja: "実行可能", en: "Ready" },
  hold: { ja: "保留", en: "Hold" },
  done: { ja: "完了", en: "Done" },
  cancelled: { ja: "取消", en: "Cancelled" },
};

const STATUS_COLORS: Record<Status, string> = {
  pending: "#9ca3af",
  review: "#eab308",
  ready: "#22c55e",
  hold: "#f97316",
  done: "#3b82f6",
  cancelled: "#ef4444",
};

const TARGET_TYPE_COLORS: Record<string, string> = {
  task: "#3b82f6",
  hypothesis: "#a855f7",
  definition: "#22c55e",
  "work-idea": "#f97316",
  material: "#14b8a6",
  split: "#ef4444",
  merge: "#eab308",
};

const FILTER_TABS: { key: "all" | Status; labelJa: string; labelEn: string }[] = [
  { key: "all", labelJa: "全て", labelEn: "All" },
  { key: "pending", labelJa: "未処理", labelEn: "Pending" },
  { key: "review", labelJa: "レビュー", labelEn: "Review" },
  { key: "ready", labelJa: "実行可能", labelEn: "Ready" },
  { key: "hold", labelJa: "保留", labelEn: "Hold" },
  { key: "done", labelJa: "完了", labelEn: "Done" },
];

type Props = {
  queue: ConversionItem[];
  topics: TopicItem[];
  onAddToQueue: (item: Omit<ConversionItem, "id" | "createdAt">) => void;
  onUpdateStatus: (id: string, status: ConversionItem["status"]) => void;
  onRemoveFromQueue: (id: string) => void;
  onNavigate: (topicId: string, nodeId: string) => void;
  lang?: "ja" | "en";
};

export function ConversionQueuePanel({ queue, topics, onAddToQueue, onUpdateStatus, onRemoveFromQueue, onNavigate, lang }: Props) {
  const l = lang || "ja";
  const [filter, setFilter] = useState<"all" | Status>("all");
  const [expandedNotes, setExpandedNotes] = useState<Set<string>>(new Set());

  const counts: Record<Status, number> = { pending: 0, review: 0, ready: 0, hold: 0, done: 0, cancelled: 0 };
  for (const item of queue) {
    counts[item.status]++;
  }

  const filtered = filter === "all" ? queue : queue.filter((item) => item.status === filter);

  const toggleNote = (id: string) => {
    setExpandedNotes((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="rounded-lg border p-1.5" style={{ borderColor: "var(--tw-border)", background: "var(--tw-bg-card)" }}>
      <div className="text-[9px] font-medium mb-1.5" style={{ color: "var(--tw-text)" }}>
        {l === "ja" ? "変換キュー" : "Conversion Queue"} ({queue.length})
      </div>

      {/* Status filter tabs */}
      <div className="flex flex-wrap gap-0.5 mb-1.5">
        {FILTER_TABS.map((tab) => {
          const isActive = filter === tab.key;
          const count = tab.key === "all" ? queue.length : counts[tab.key as Status];
          return (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key as "all" | Status)}
              className="inline-flex items-center gap-0.5 rounded-md border px-1.5 py-[2px] text-[8px] leading-none transition"
              style={{
                borderColor: isActive ? "var(--tw-accent)" : "var(--tw-border)",
                background: isActive ? "var(--tw-accent)" : "var(--tw-bg-input)",
                color: isActive ? "#fff" : "var(--tw-text-dim)",
              }}
            >
              {l === "ja" ? tab.labelJa : tab.labelEn}
              <span
                className="inline-flex items-center justify-center rounded-full min-w-[14px] h-[12px] text-[7px] leading-none px-0.5"
                style={{
                  background: isActive ? "rgba(255,255,255,0.25)" : "var(--tw-bg-card)",
                  color: isActive ? "#fff" : "var(--tw-text-muted)",
                }}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Queue items */}
      {filtered.length === 0 && (
        <div className="text-[8px] py-2 text-center" style={{ color: "var(--tw-text-muted)" }}>
          {l === "ja" ? "アイテムなし" : "No items"}
        </div>
      )}

      <div className="space-y-1">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="rounded-md border p-1"
            style={{ borderColor: "var(--tw-border)", background: "var(--tw-bg-input)" }}
          >
            <div className="flex items-center gap-1 flex-wrap">
              {/* Source label (clickable) */}
              <button
                onClick={() => onNavigate(item.sourceTopicId, item.sourceNodeId)}
                className="text-[9px] truncate max-w-[120px] underline cursor-pointer"
                style={{ color: "var(--tw-accent)" }}
                title={item.sourceLabel}
              >
                {item.sourceLabel}
              </button>

              {/* Arrow */}
              <span className="text-[8px]" style={{ color: "var(--tw-text-muted)" }}>&rarr;</span>

              {/* Target type badge */}
              <span
                className="inline-flex items-center rounded-full px-1.5 py-[1px] text-[7px] leading-none font-medium"
                style={{
                  background: `${TARGET_TYPE_COLORS[item.targetType] || "#6b7280"}22`,
                  color: TARGET_TYPE_COLORS[item.targetType] || "#6b7280",
                  border: `1px solid ${TARGET_TYPE_COLORS[item.targetType] || "#6b7280"}44`,
                }}
              >
                {item.targetType}
              </span>

              {/* Status badge */}
              <span
                className="inline-flex items-center rounded-full px-1.5 py-[1px] text-[7px] leading-none font-medium"
                style={{
                  background: `${STATUS_COLORS[item.status]}22`,
                  color: STATUS_COLORS[item.status],
                  border: `1px solid ${STATUS_COLORS[item.status]}44`,
                }}
              >
                {STATUS_LABELS[item.status][l]}
              </span>

              <div className="flex-1" />

              {/* Delete button */}
              <button
                onClick={() => onRemoveFromQueue(item.id)}
                className="text-[8px] px-1 py-[1px] rounded border"
                style={{ borderColor: "var(--tw-border)", color: "#ef4444", background: "var(--tw-bg-card)" }}
                title={l === "ja" ? "削除" : "Delete"}
              >
                &times;
              </button>
            </div>

            {/* Status change row */}
            <div className="mt-0.5 flex items-center gap-0.5">
              <Select
                value={item.status}
                onChange={(e) => onUpdateStatus(item.id, e.target.value as Status)}
                className="!text-[8px] !py-0.5 !px-1"
                style={{ maxWidth: "100px" }}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{STATUS_LABELS[s][l]}</option>
                ))}
              </Select>

              {/* Note toggle */}
              {item.note && (
                <button
                  onClick={() => toggleNote(item.id)}
                  className="text-[7px] px-1 rounded border"
                  style={{ borderColor: "var(--tw-border)", color: "var(--tw-text-dim)", background: "var(--tw-bg-card)" }}
                >
                  {expandedNotes.has(item.id) ? (l === "ja" ? "メモ閉" : "hide") : (l === "ja" ? "メモ" : "note")}
                </button>
              )}
            </div>

            {/* Expanded note */}
            {item.note && expandedNotes.has(item.id) && (
              <div className="mt-0.5 text-[8px] rounded p-1" style={{ color: "var(--tw-text-dim)", background: "var(--tw-bg-card)" }}>
                {item.note}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
