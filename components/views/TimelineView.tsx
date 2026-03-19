import React, { useMemo, useState, useRef, useCallback } from "react";
import type { TopicItem, NodeItem } from "../../types";

type TimelineNode = {
  node: NodeItem;
  topicId: string;
  topicTitle: string;
  ts: number; // epoch ms
  dateStr: string;
};

type TimelineAxis = "created" | "updated";
type TimelineGroup = "none" | "type" | "layer" | "depth" | "topic";

const GROUP_LABELS: Record<TimelineGroup, { ja: string; en: string }> = {
  none: { ja: "なし", en: "None" },
  type: { ja: "タイプ", en: "Type" },
  layer: { ja: "レイヤー", en: "Layer" },
  depth: { ja: "深度", en: "Depth" },
  topic: { ja: "球体", en: "Sphere" },
};

const TYPE_COLORS: Record<string, string> = {
  opinion: "#3b82f6", fact: "#22c55e", question: "#f59e0b", idea: "#a855f7",
  emotion: "#ec4899", action: "#06b6d4", reference: "#64748b", meta: "#6366f1",
};

function getColor(node: NodeItem): string {
  return TYPE_COLORS[node.type] || "#94a3b8";
}

function buildTimeline(topics: TopicItem[], axis: TimelineAxis): TimelineNode[] {
  const items: TimelineNode[] = [];
  for (const topic of topics) {
    for (const node of topic.nodes) {
      const raw = axis === "updated" ? (node.updatedAt || node.createdAt) : node.createdAt;
      if (!raw) continue;
      const ts = new Date(raw).getTime();
      if (isNaN(ts)) continue;
      items.push({
        node,
        topicId: topic.id,
        topicTitle: topic.title,
        ts,
        dateStr: new Date(raw).toLocaleDateString(),
      });
    }
  }
  items.sort((a, b) => a.ts - b.ts);
  return items;
}

function groupItems(items: TimelineNode[], groupBy: TimelineGroup): Map<string, TimelineNode[]> {
  const map = new Map<string, TimelineNode[]>();
  for (const item of items) {
    let key: string;
    switch (groupBy) {
      case "type": key = item.node.type; break;
      case "layer": key = item.node.layer || "(none)"; break;
      case "depth": key = `d${item.node.depth ?? 0}`; break;
      case "topic": key = item.topicTitle; break;
      default: key = "all"; break;
    }
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(item);
  }
  return map;
}

export function TimelineView({
  topics,
  lang,
  onSelectNode,
}: {
  topics: TopicItem[];
  lang?: "ja" | "en";
  onSelectNode?: (topicId: string, nodeId: string) => void;
}) {
  const l = lang || "ja";
  const [axis, setAxis] = useState<TimelineAxis>("created");
  const [groupBy, setGroupBy] = useState<TimelineGroup>("none");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const allItems = useMemo(() => buildTimeline(topics, axis), [topics, axis]);
  const grouped = useMemo(() => groupItems(allItems, groupBy), [allItems, groupBy]);

  // Time range
  const minTs = allItems.length > 0 ? allItems[0].ts : Date.now();
  const maxTs = allItems.length > 0 ? allItems[allItems.length - 1].ts : Date.now();
  const range = Math.max(maxTs - minTs, 86400000); // min 1 day

  // Date ticks
  const ticks = useMemo(() => {
    const result: { ts: number; label: string }[] = [];
    if (allItems.length === 0) return result;
    const dayMs = 86400000;
    const startDay = Math.floor(minTs / dayMs) * dayMs;
    const endDay = Math.ceil(maxTs / dayMs) * dayMs;
    const totalDays = (endDay - startDay) / dayMs;
    const step = totalDays <= 14 ? 1 : totalDays <= 60 ? 7 : 30;
    for (let t = startDay; t <= endDay; t += step * dayMs) {
      const d = new Date(t);
      result.push({
        ts: t,
        label: step >= 30
          ? `${d.getFullYear()}/${d.getMonth() + 1}`
          : `${d.getMonth() + 1}/${d.getDate()}`,
      });
    }
    return result;
  }, [minTs, maxTs, allItems.length]);

  const xPos = useCallback((ts: number) => {
    return ((ts - minTs) / range) * 100;
  }, [minTs, range]);

  const groups = Array.from(grouped.entries());

  return (
    <div className="p-4 h-full overflow-auto" style={{ background: "var(--tw-bg)", color: "var(--tw-text)" }}>
      {/* Header */}
      <div className="flex items-center gap-3 mb-3 flex-wrap">
        <div className="text-[13px] font-medium">{l === "ja" ? "タイムライン" : "Timeline"}</div>
        <div className="text-[9px]" style={{ color: "var(--tw-text-dim)" }}>
          {allItems.length} nodes
        </div>

        {/* Axis toggle */}
        <div className="flex gap-1 ml-auto">
          {(["created", "updated"] as TimelineAxis[]).map((a) => (
            <button
              key={a}
              onClick={() => setAxis(a)}
              className="rounded-full px-2 py-0.5 text-[8px] border"
              style={{
                borderColor: axis === a ? "var(--tw-accent)" : "var(--tw-border)",
                background: axis === a ? "var(--tw-accent)" : "transparent",
                color: axis === a ? "#fff" : "var(--tw-text-dim)",
              }}
            >
              {a === "created" ? (l === "ja" ? "作成日" : "Created") : (l === "ja" ? "更新日" : "Updated")}
            </button>
          ))}
        </div>

        {/* Group by */}
        <select
          value={groupBy}
          onChange={(e) => setGroupBy(e.target.value as TimelineGroup)}
          className="rounded border px-1.5 py-0.5 text-[8px]"
          style={{ background: "var(--tw-bg-input)", borderColor: "var(--tw-border)", color: "var(--tw-text)" }}
        >
          {(Object.keys(GROUP_LABELS) as TimelineGroup[]).map((g) => (
            <option key={g} value={g}>{GROUP_LABELS[g][l]}</option>
          ))}
        </select>
      </div>

      {/* Timeline area */}
      <div ref={containerRef} className="relative" style={{ minHeight: groups.length * 48 + 40 }}>
        {/* Date ticks */}
        <div className="relative h-5 mb-1" style={{ borderBottom: "1px solid var(--tw-border)" }}>
          {ticks.map((tick, i) => (
            <div
              key={i}
              className="absolute text-[7px]"
              style={{
                left: `${xPos(tick.ts)}%`,
                color: "var(--tw-text-muted)",
                transform: "translateX(-50%)",
              }}
            >
              {tick.label}
            </div>
          ))}
        </div>

        {/* Vertical grid lines */}
        {ticks.map((tick, i) => (
          <div
            key={`g${i}`}
            className="absolute top-5 bottom-0"
            style={{
              left: `${xPos(tick.ts)}%`,
              width: 1,
              background: "var(--tw-border)",
              opacity: 0.3,
            }}
          />
        ))}

        {/* Lanes */}
        {groups.map(([groupKey, items], laneIdx) => (
          <div key={groupKey} className="relative" style={{ height: 44, marginTop: 4 }}>
            {/* Lane label */}
            {groupBy !== "none" && (
              <div
                className="absolute left-0 top-0 text-[7px] z-10 px-1 rounded"
                style={{ color: "var(--tw-text-muted)", background: "var(--tw-bg-panel)" }}
              >
                {groupKey}
              </div>
            )}

            {/* Lane background */}
            <div
              className="absolute inset-x-0 top-2 bottom-0 rounded"
              style={{ background: laneIdx % 2 === 0 ? "var(--tw-bg-card)" : "transparent" }}
            />

            {/* Nodes */}
            {items.map((item) => {
              const x = xPos(item.ts);
              const isHovered = hoveredId === item.node.id;
              return (
                <div
                  key={item.node.id}
                  className="absolute cursor-pointer transition-transform"
                  style={{
                    left: `${x}%`,
                    top: 8,
                    transform: `translateX(-50%) ${isHovered ? "scale(1.6)" : "scale(1)"}`,
                    zIndex: isHovered ? 20 : 1,
                  }}
                  onMouseEnter={() => setHoveredId(item.node.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => onSelectNode?.(item.topicId, item.node.id)}
                >
                  {/* Dot */}
                  <div
                    className="rounded-full"
                    style={{
                      width: 8,
                      height: 8,
                      background: getColor(item.node),
                      opacity: isHovered ? 1 : 0.7,
                      boxShadow: isHovered ? `0 0 6px ${getColor(item.node)}` : "none",
                    }}
                  />

                  {/* Tooltip */}
                  {isHovered && (
                    <div
                      className="absolute left-1/2 -translate-x-1/2 bottom-full mb-1 whitespace-nowrap rounded border px-1.5 py-0.5 text-[7px] pointer-events-none"
                      style={{ background: "var(--tw-bg-panel)", borderColor: "var(--tw-border)", color: "var(--tw-text)" }}
                    >
                      <div className="font-medium">{item.node.label}</div>
                      <div style={{ color: "var(--tw-text-muted)" }}>
                        {item.topicTitle} / {item.node.type} / {item.dateStr}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap gap-2">
        {Object.entries(TYPE_COLORS).map(([type, color]) => (
          <div key={type} className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full" style={{ background: color }} />
            <span className="text-[7px]" style={{ color: "var(--tw-text-muted)" }}>{type}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
