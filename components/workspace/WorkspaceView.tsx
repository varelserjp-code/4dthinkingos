import React from "react";
import type { TopicItem, TopicLinkItem } from "../../types";

export function WorkspaceView({ topics, topicLinks, selectedTopicId, onSelectTopic }: { topics: TopicItem[]; topicLinks: TopicLinkItem[]; selectedTopicId: string | null; onSelectTopic: (id: string) => void }) {
  // Collect all canvas regions from all topics
  const allRegions = topics.flatMap((t) =>
    (t.canvasRegions || []).map((r) => ({ ...r, topicId: t.id, topicTitle: t.title }))
  );

  return (
    <div className="relative h-full w-full overflow-hidden rounded-[16px] border border-white/10 bg-[#030303]">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:30px_30px] opacity-30" />
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
        {/* Named canvas regions */}
        {allRegions.map((region) => (
          <g key={region.id}>
            <rect
              x={region.bounds.x}
              y={region.bounds.y}
              width={region.bounds.w}
              height={region.bounds.h}
              fill={region.color || "rgba(255,255,255,0.03)"}
              stroke={region.color || "rgba(255,255,255,0.1)"}
              strokeWidth="0.15"
              strokeDasharray="0.5 0.3"
              rx="0.5"
              fillOpacity="0.08"
            />
            <text
              x={region.bounds.x + 0.5}
              y={region.bounds.y + 1.5}
              fontSize="1.1"
              fill={region.color || "rgba(255,255,255,0.3)"}
              fillOpacity="0.6"
            >
              {region.label}
            </text>
          </g>
        ))}

        {/* Topic links */}
        {topicLinks.map((link) => {
          const from = topics.find((t) => t.id === link.from);
          const to = topics.find((t) => t.id === link.to);
          if (!from || !to) return null;
          return (
            <g key={link.id}>
              <line x1={from.workspace.x} y1={from.workspace.y} x2={to.workspace.x} y2={to.workspace.y} stroke="rgba(255,255,255,0.15)" strokeWidth="0.24" />
              <text x={(from.workspace.x + to.workspace.x) / 2} y={(from.workspace.y + to.workspace.y) / 2 - 0.7} fontSize="1.3" textAnchor="middle" fill="rgba(255,255,255,0.36)">{link.relation}</text>
            </g>
          );
        })}

        {/* Topic spheres */}
        {topics.map((topic) => {
          const active = topic.id === selectedTopicId;
          return (
            <g key={topic.id} style={{ cursor: "pointer" }} onClick={() => onSelectTopic(topic.id)}>
              <circle cx={topic.workspace.x} cy={topic.workspace.y} r={topic.workspace.size / 8.2} fill={active ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.05)"} stroke={active ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.22)"} strokeWidth="0.32" />
              <text x={topic.workspace.x} y={topic.workspace.y - 0.6} textAnchor="middle" fontSize="1.9" fill="white">{topic.title}</text>
              <text x={topic.workspace.x} y={topic.workspace.y + 1.7} textAnchor="middle" fontSize="1.15" fill="rgba(255,255,255,0.48)">{topic.folder}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
