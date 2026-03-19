import React, { useMemo } from "react";
import type { TopicItem, TopicLinkItem, NodeItem } from "../../types";

type Issue = {
  category: string;
  severity: "high" | "medium" | "low";
  label: string;
  topicId: string;
  nodeId?: string;
};

function collectIssues(topics: TopicItem[], topicLinks: TopicLinkItem[]): Issue[] {
  const issues: Issue[] = [];
  const now = Date.now();
  const STALE_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

  const allNodeMap = new Map<string, { node: NodeItem; topicId: string }>();
  const labelCount = new Map<string, { count: number; entries: { topicId: string; nodeId: string }[] }>();

  for (const topic of topics) {
    for (const node of topic.nodes) {
      allNodeMap.set(node.id, { node, topicId: topic.id });

      // Duplicate name detection
      const key = node.label.trim().toLowerCase();
      if (!labelCount.has(key)) labelCount.set(key, { count: 0, entries: [] });
      const entry = labelCount.get(key)!;
      entry.count++;
      entry.entries.push({ topicId: topic.id, nodeId: node.id });

      // Inbox overflow
      if (node.intakeStatus === "inbox") {
        issues.push({ category: "inbox", severity: "medium", label: `Inbox: ${node.label}`, topicId: topic.id, nodeId: node.id });
      }

      // Stale nodes
      if (node.updatedAt) {
        const age = now - new Date(node.updatedAt).getTime();
        if (age > STALE_MS && node.workStatus !== "done" && node.workStatus !== "frozen" && node.workStatus !== "published") {
          issues.push({ category: "stale", severity: "low", label: `Stale (${Math.floor(age / (24 * 60 * 60 * 1000))}d): ${node.label}`, topicId: topic.id, nodeId: node.id });
        }
      }

      // Low confidence + unverified
      if ((node.confidence != null && node.confidence < 0.3) && node.evidenceBasis === "unverified") {
        issues.push({ category: "confidence", severity: "high", label: `Low confidence + unverified: ${node.label}`, topicId: topic.id, nodeId: node.id });
      }

      // Orphan nodes (no edges)
      const hasEdge = topic.edges.some((e) => e.from === node.id || e.to === node.id);
      if (!hasEdge && topic.nodes.length > 1) {
        issues.push({ category: "orphan", severity: "low", label: `Orphan: ${node.label}`, topicId: topic.id, nodeId: node.id });
      }

      // Material unread
      if (node.materialStatus === "unread") {
        issues.push({ category: "material", severity: "medium", label: `Unread material: ${node.label}`, topicId: topic.id, nodeId: node.id });
      }

      // URL without verification
      if (node.linkedUrls && node.linkedUrls.length > 0 && !node.evidenceBasis) {
        issues.push({ category: "url", severity: "low", label: `URL unverified: ${node.label}`, topicId: topic.id, nodeId: node.id });
      }
    }

    // Broken edge references
    const nodeIds = new Set(topic.nodes.map((n) => n.id));
    for (const edge of topic.edges) {
      if (!nodeIds.has(edge.from) || !nodeIds.has(edge.to)) {
        issues.push({ category: "broken", severity: "high", label: `Broken edge: ${edge.from} → ${edge.to}`, topicId: topic.id });
      }
    }
  }

  // Duplicate names
  for (const [name, entry] of labelCount) {
    if (entry.count > 1) {
      for (const e of entry.entries) {
        issues.push({ category: "duplicate", severity: "medium", label: `Duplicate name: "${name}"`, topicId: e.topicId, nodeId: e.nodeId });
      }
    }
  }

  // Broken topic links
  const topicIds = new Set(topics.map((t) => t.id));
  for (const link of topicLinks) {
    if (!topicIds.has(link.from) || !topicIds.has(link.to)) {
      issues.push({ category: "broken", severity: "high", label: `Broken topic link: ${link.from} → ${link.to}`, topicId: link.from });
    }
  }

  return issues;
}

const CATEGORY_LABELS: Record<string, { ja: string; en: string; color: string }> = {
  inbox: { ja: "未処理 Inbox", en: "Inbox Backlog", color: "text-blue-400" },
  stale: { ja: "放置ノード", en: "Stale Nodes", color: "text-yellow-400" },
  confidence: { ja: "低確信度+未検証", en: "Low Confidence", color: "text-red-400" },
  orphan: { ja: "孤立ノード", en: "Orphan Nodes", color: "text-orange-400" },
  duplicate: { ja: "重複名称", en: "Duplicate Names", color: "text-purple-400" },
  broken: { ja: "参照切れ", en: "Broken References", color: "text-red-500" },
  material: { ja: "未読資料", en: "Unread Materials", color: "text-cyan-400" },
  url: { ja: "URL 未検証", en: "URL Unverified", color: "text-teal-400" },
};

const SEVERITY_BADGE: Record<string, string> = {
  high: "bg-red-500/20 text-red-400",
  medium: "bg-yellow-500/20 text-yellow-400",
  low: "bg-white/10 text-white/40",
};

export function MaintenanceView({
  topics,
  topicLinks,
  onSelectNode,
  lang,
}: {
  topics: TopicItem[];
  topicLinks: TopicLinkItem[];
  onSelectNode: (topicId: string, nodeId: string | null) => void;
  lang?: "ja" | "en";
}) {
  const l = lang || "ja";
  const issues = useMemo(() => collectIssues(topics, topicLinks), [topics, topicLinks]);

  const grouped = useMemo(() => {
    const map = new Map<string, Issue[]>();
    for (const issue of issues) {
      if (!map.has(issue.category)) map.set(issue.category, []);
      map.get(issue.category)!.push(issue);
    }
    return map;
  }, [issues]);

  const summary = useMemo(() => {
    let high = 0, medium = 0, low = 0;
    for (const issue of issues) {
      if (issue.severity === "high") high++;
      else if (issue.severity === "medium") medium++;
      else low++;
    }
    return { high, medium, low, total: issues.length };
  }, [issues]);

  return (
    <div className="absolute inset-0 overflow-auto bg-[#020202] p-4">
      <div className="flex items-center gap-3 mb-4">
        <div className="text-[10px] uppercase tracking-wider text-white/30">
          {l === "ja" ? "保守ダッシュボード" : "Maintenance Dashboard"}
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-4 gap-2 mb-4">
        <div className="rounded-lg border border-white/10 bg-black/40 p-3 text-center">
          <div className="text-[20px] font-light text-white/80">{summary.total}</div>
          <div className="text-[8px] text-white/30 uppercase">{l === "ja" ? "全件" : "Total"}</div>
        </div>
        <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-center">
          <div className="text-[20px] font-light text-red-400">{summary.high}</div>
          <div className="text-[8px] text-red-400/50 uppercase">{l === "ja" ? "高" : "High"}</div>
        </div>
        <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/5 p-3 text-center">
          <div className="text-[20px] font-light text-yellow-400">{summary.medium}</div>
          <div className="text-[8px] text-yellow-400/50 uppercase">{l === "ja" ? "中" : "Medium"}</div>
        </div>
        <div className="rounded-lg border border-white/10 bg-black/40 p-3 text-center">
          <div className="text-[20px] font-light text-white/40">{summary.low}</div>
          <div className="text-[8px] text-white/25 uppercase">{l === "ja" ? "低" : "Low"}</div>
        </div>
      </div>

      {issues.length === 0 && (
        <div className="text-center py-8 text-[10px] text-white/30">
          {l === "ja" ? "問題は検出されませんでした" : "No issues detected"}
        </div>
      )}

      {/* Category groups */}
      {Array.from(grouped.entries()).map(([category, categoryIssues]) => {
        const catLabel = CATEGORY_LABELS[category] || { ja: category, en: category, color: "text-white/50" };
        return (
          <div key={category} className="mb-3">
            <div className="flex items-center gap-2 mb-1.5">
              <span className={`text-[9px] font-medium ${catLabel.color}`}>{catLabel[l]}</span>
              <span className="text-[8px] text-white/25">{categoryIssues.length}</span>
            </div>
            <div className="space-y-0.5">
              {categoryIssues.slice(0, 20).map((issue, i) => (
                <div
                  key={i}
                  onClick={() => onSelectNode(issue.topicId, issue.nodeId || null)}
                  className="flex items-center gap-2 rounded-md px-2 py-1 cursor-pointer hover:bg-white/[0.03] transition-colors"
                >
                  <span className={`rounded px-1 py-0.5 text-[7px] ${SEVERITY_BADGE[issue.severity]}`}>
                    {issue.severity}
                  </span>
                  <span className="text-[8px] text-white/60 truncate flex-1">{issue.label}</span>
                </div>
              ))}
              {categoryIssues.length > 20 && (
                <div className="text-[7px] text-white/20 pl-2">+{categoryIssues.length - 20} more</div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
