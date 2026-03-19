import React from "react";
import type { NodeItem } from "../../types";

export function PageRankPanel({ title, rankedNodes, pageRankMap, onSelectNode }: { title: string; rankedNodes: NodeItem[]; pageRankMap: Map<string, number>; onSelectNode: (nodeId: string) => void }) {
  return (
    <div className="mt-1.5 rounded-lg border border-white/10 bg-white/[0.03] p-1.5">
      <div className="text-[9px] text-white/92">{title}</div>
      <div className="mt-1.5 space-y-1">{rankedNodes.map((node) => <button key={node.id} className="flex w-full items-center justify-between rounded-md border border-white/10 bg-black/40 px-2 py-1 text-[9px] text-white/72" onClick={() => onSelectNode(node.id)}><span className="truncate">{node.label}</span><span className="text-white/38">{(pageRankMap.get(node.id) || 0).toFixed(3)}</span></button>)}</div>
    </div>
  );
}
