import React, { useMemo } from "react";
import type { TopicItem, TopicLinkItem, JournalEntry } from "../../types";

type StatCard = { label: string; value: string | number; sub?: string };

function computeStats(topics: TopicItem[], topicLinks: TopicLinkItem[], journals: JournalEntry[]) {
  const cards: StatCard[] = [];
  const totalNodes = topics.reduce((sum, t) => sum + t.nodes.length, 0);
  const totalEdges = topics.reduce((sum, t) => sum + t.edges.length, 0);
  const totalTasks = topics.reduce((sum, t) => sum + t.nodes.filter((n) => n.task).length, 0);
  const tasksByStatus = { todo: 0, doing: 0, done: 0, archived: 0 };
  topics.forEach((t) => t.nodes.forEach((n) => { if (n.task) tasksByStatus[n.task.status]++; }));

  cards.push({ label: "Spheres", value: topics.length });
  cards.push({ label: "Total Nodes", value: totalNodes, sub: `avg ${topics.length ? (totalNodes / topics.length).toFixed(1) : 0}/sphere` });
  cards.push({ label: "Total Edges", value: totalEdges, sub: `avg ${topics.length ? (totalEdges / topics.length).toFixed(1) : 0}/sphere` });
  cards.push({ label: "Topic Links", value: topicLinks.length });
  cards.push({ label: "Tasks", value: totalTasks, sub: `${tasksByStatus.todo} todo / ${tasksByStatus.doing} doing / ${tasksByStatus.done} done` });
  cards.push({ label: "Journal Entries", value: journals.length });

  // Type distribution
  const typeDist = new Map<string, number>();
  topics.forEach((t) => t.nodes.forEach((n) => typeDist.set(n.type, (typeDist.get(n.type) || 0) + 1)));

  // Layer distribution
  const layerDist = new Map<string, number>();
  topics.forEach((t) => t.nodes.forEach((n) => layerDist.set(n.layer, (layerDist.get(n.layer) || 0) + 1)));

  // Folder distribution
  const folderDist = new Map<string, number>();
  topics.forEach((t) => folderDist.set(t.folder, (folderDist.get(t.folder) || 0) + 1));

  // Avg confidence
  const confNodes = topics.flatMap((t) => t.nodes.filter((n) => n.confidence != null));
  const avgConf = confNodes.length ? confNodes.reduce((s, n) => s + (n.confidence || 0), 0) / confNodes.length : 0;
  if (confNodes.length) cards.push({ label: "Avg Confidence", value: (avgConf * 100).toFixed(1) + "%", sub: `${confNodes.length} rated nodes` });

  // Nested spheres
  const nested = topics.filter((t) => t.parentTopicId).length;
  if (nested) cards.push({ label: "Nested Spheres", value: nested });

  // Shared nodes
  const sharedCount = topics.reduce((sum, t) => sum + t.nodes.filter((n) => n.sharedId).length, 0);
  if (sharedCount) cards.push({ label: "Shared Nodes", value: sharedCount });

  // ── Theory-derived distributions ──

  // Hypothesis Stage
  const hypothesisDist = new Map<string, number>();
  topics.forEach((t) => t.nodes.forEach((n) => {
    if (n.hypothesisStage) hypothesisDist.set(n.hypothesisStage, (hypothesisDist.get(n.hypothesisStage) || 0) + 1);
  }));

  // Knowledge Phase (SECI)
  const seciDist = new Map<string, number>();
  topics.forEach((t) => t.nodes.forEach((n) => {
    if (n.knowledgePhase) seciDist.set(n.knowledgePhase, (seciDist.get(n.knowledgePhase) || 0) + 1);
  }));

  // Membership Status
  const membershipDist = new Map<string, number>();
  topics.forEach((t) => t.nodes.forEach((n) => {
    if (n.membershipStatus) membershipDist.set(n.membershipStatus, (membershipDist.get(n.membershipStatus) || 0) + 1);
  }));

  // Contradiction Type (edges)
  const contradictionDist = new Map<string, number>();
  topics.forEach((t) => t.edges.forEach((e) => {
    if (e.contradictionType) contradictionDist.set(e.contradictionType, (contradictionDist.get(e.contradictionType) || 0) + 1);
  }));

  // Transform Op (edges)
  const transformDist = new Map<string, number>();
  topics.forEach((t) => t.edges.forEach((e) => {
    if (e.transformOp) transformDist.set(e.transformOp, (transformDist.get(e.transformOp) || 0) + 1);
  }));

  // Observer usage
  const observerCount = topics.reduce((sum, t) => sum + t.nodes.filter((n) => n.observer?.viewpoint || n.observer?.role).length, 0);
  if (observerCount) cards.push({ label: "Observer-tagged", value: observerCount });

  // Confidence log entries
  const logCount = topics.reduce((sum, t) => sum + t.nodes.reduce((s, n) => s + (n.confidenceLog?.length || 0), 0), 0);
  if (logCount) cards.push({ label: "Confidence Logs", value: logCount });

  // Active methods usage
  const methodUsage = new Map<string, number>();
  topics.forEach((t) => (t.activeMethods || []).forEach((m) => methodUsage.set(m, (methodUsage.get(m) || 0) + 1)));

  // Extensions coverage: how many nodes have extensions filled for each active method
  const extensionCoverage = new Map<string, number>();
  topics.forEach((t) => t.nodes.forEach((n) => {
    if (n.extensions) {
      Object.keys(n.extensions).forEach((mid) => {
        const fields = Object.keys(n.extensions![mid] || {}).length;
        if (fields > 0) extensionCoverage.set(mid, (extensionCoverage.get(mid) || 0) + 1);
      });
    }
  }));

  // Extension fields distribution (across all methods)
  const extFieldDist = new Map<string, number>();
  topics.forEach((t) => t.nodes.forEach((n) => {
    if (n.extensions) {
      Object.entries(n.extensions).forEach(([mid, fields]) => {
        Object.keys(fields as Record<string, unknown>).forEach((key) => {
          const label = `${mid.split("-")[0]}.${key}`;
          extFieldDist.set(label, (extFieldDist.get(label) || 0) + 1);
        });
      });
    }
  }));

  return { cards, typeDist, layerDist, folderDist, hypothesisDist, seciDist, membershipDist, contradictionDist, transformDist, methodUsage, extensionCoverage, extFieldDist };
}

function BarChart({ data, title, color }: { data: Map<string, number>; title: string; color?: string }) {
  const entries = Array.from(data.entries()).sort((a, b) => b[1] - a[1]);
  if (entries.length === 0) return null;
  const max = Math.max(...entries.map(([, v]) => v), 1);
  const barColor = color || "bg-blue-500/30";

  return (
    <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
      <div className="mb-2 text-[9px] uppercase tracking-wider text-white/30">{title}</div>
      <div className="space-y-1">
        {entries.map(([key, count]) => (
          <div key={key} className="flex items-center gap-2">
            <div className="w-16 truncate text-right text-[8px] text-white/40">{key}</div>
            <div className="flex-1">
              <div
                className={`h-3 rounded-sm ${barColor}`}
                style={{ width: `${(count / max) * 100}%` }}
              />
            </div>
            <div className="w-6 text-[8px] text-white/30">{count}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StatsView({
  topics,
  topicLinks,
  journals,
}: {
  topics: TopicItem[];
  topicLinks: TopicLinkItem[];
  journals: JournalEntry[];
}) {
  const stats = useMemo(
    () => computeStats(topics, topicLinks, journals),
    [topics, topicLinks, journals]
  );

  // Per-sphere stats
  const sphereStats = useMemo(() => {
    return topics
      .map((t) => ({
        id: t.id,
        title: t.title,
        nodes: t.nodes.length,
        edges: t.edges.length,
        density: t.nodes.length > 1 ? (t.edges.length / (t.nodes.length * (t.nodes.length - 1) / 2)).toFixed(2) : "0",
      }))
      .sort((a, b) => b.nodes - a.nodes);
  }, [topics]);

  return (
    <div className="absolute inset-0 overflow-auto bg-[#020202] p-4">
      <div className="mb-4 text-[10px] uppercase tracking-wider text-white/30">Statistics</div>

      {/* Summary cards */}
      <div className="mb-4 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
        {stats.cards.map((card) => (
          <div key={card.label} className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3 text-center">
            <div className="text-[18px] font-light text-white/80">{card.value}</div>
            <div className="text-[8px] uppercase tracking-wider text-white/30">{card.label}</div>
            {card.sub && <div className="mt-0.5 text-[7px] text-white/20">{card.sub}</div>}
          </div>
        ))}
      </div>

      {/* Core distributions */}
      <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
        <BarChart data={stats.typeDist} title="Node Types" />
        <BarChart data={stats.layerDist} title="Layers" />
        <BarChart data={stats.folderDist} title="Folders" />
      </div>

      {/* Theory-derived distributions */}
      <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
        <BarChart data={stats.hypothesisDist} title="Hypothesis Stages" color="bg-orange-500/30" />
        <BarChart data={stats.seciDist} title="SECI Phases" color="bg-green-500/30" />
        <BarChart data={stats.membershipDist} title="Membership Status" color="bg-purple-500/30" />
      </div>

      {/* Edge-level distributions */}
      <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-2">
        <BarChart data={stats.contradictionDist} title="Contradiction Types" color="bg-red-500/30" />
        <BarChart data={stats.transformDist} title="Transform Operations" color="bg-teal-500/30" />
      </div>

      {/* Management Method / Extensions distributions */}
      <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
        <BarChart data={stats.methodUsage} title="Active Methods (by sphere)" color="bg-indigo-500/30" />
        <BarChart data={stats.extensionCoverage} title="Extension Coverage (nodes)" color="bg-cyan-500/30" />
        <BarChart data={stats.extFieldDist} title="Extension Fields" color="bg-amber-500/30" />
      </div>

      {/* Per-sphere table */}
      <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
        <div className="mb-2 text-[9px] uppercase tracking-wider text-white/30">Spheres by Size</div>
        <table className="w-full text-[9px]">
          <thead>
            <tr className="border-b border-white/10 text-left text-[8px] uppercase tracking-wider text-white/30">
              <th className="px-2 py-1">Title</th>
              <th className="px-2 py-1">Nodes</th>
              <th className="px-2 py-1">Edges</th>
              <th className="px-2 py-1">Density</th>
            </tr>
          </thead>
          <tbody>
            {sphereStats.map((s) => (
              <tr key={s.id} className="border-b border-white/5">
                <td className="px-2 py-1 text-white/60 truncate" style={{ maxWidth: 200 }}>{s.title}</td>
                <td className="px-2 py-1 text-white/40">{s.nodes}</td>
                <td className="px-2 py-1 text-white/40">{s.edges}</td>
                <td className="px-2 py-1 text-white/40">{s.density}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
