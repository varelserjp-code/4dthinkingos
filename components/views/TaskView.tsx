import React from "react";
import type { TopicItem, NodeItem } from "../../types";
import { Button } from "../ui/Button";

type TaskNode = { node: NodeItem; topic: TopicItem };

const STATUS_ORDER = { todo: 0, doing: 1, done: 2, archived: 3 };
const STATUS_COLORS: Record<string, string> = {
  todo: "border-yellow-500/30 bg-yellow-500/5",
  doing: "border-blue-400/30 bg-blue-400/5",
  done: "border-green-500/30 bg-green-500/5",
  archived: "border-white/10 bg-white/[0.02]",
};

export function TaskView({ topics, onSelectTopic }: { topics: TopicItem[]; onSelectTopic: (topicId: string, nodeId: string | null) => void }) {
  // Collect all task nodes across all topics
  const taskNodes: TaskNode[] = [];
  topics.forEach((topic) => {
    topic.nodes.forEach((node) => {
      if (node.task) taskNodes.push({ node, topic });
    });
  });

  // Sort: doing first, then todo, then done, then archived. Within same status, by priority desc then deadline asc
  taskNodes.sort((a, b) => {
    const sa = STATUS_ORDER[a.node.task!.status] ?? 9;
    const sb = STATUS_ORDER[b.node.task!.status] ?? 9;
    if (sa !== sb) return sa - sb;
    const pa = a.node.task!.priority ?? 0;
    const pb = b.node.task!.priority ?? 0;
    if (pa !== pb) return pb - pa;
    const da = a.node.task!.deadline || "9999";
    const db = b.node.task!.deadline || "9999";
    return da.localeCompare(db);
  });

  // Group by status
  const grouped = new Map<string, TaskNode[]>();
  taskNodes.forEach((tn) => {
    const status = tn.node.task!.status;
    if (!grouped.has(status)) grouped.set(status, []);
    grouped.get(status)!.push(tn);
  });

  const statusLabels = { todo: "To Do", doing: "Doing", done: "Done", archived: "Archived" };

  return (
    <div className="absolute inset-0 overflow-auto bg-[#020202] p-4">
      <div className="text-[10px] uppercase tracking-wider text-white/30 mb-3">Task View</div>
      {taskNodes.length === 0 ? (
        <div className="text-center mt-12">
          <div className="text-[14px] text-white/20">No tasks yet</div>
          <div className="mt-2 text-[9px] text-white/30">Select a node in the Inspector and click "Make Task" to create one</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {(["todo", "doing", "done", "archived"] as const).map((status) => {
            const items = grouped.get(status) || [];
            return (
              <div key={status}>
                <div className="mb-2 flex items-center gap-2">
                  <div className="text-[9px] uppercase tracking-wider text-white/40">{statusLabels[status]}</div>
                  <span className="text-[8px] text-white/20">{items.length}</span>
                </div>
                <div className="space-y-1.5">
                  {items.map(({ node, topic }) => (
                    <button
                      key={node.id}
                      onClick={() => onSelectTopic(topic.id, node.id)}
                      className={`w-full rounded-lg border px-3 py-2 text-left transition-colors hover:brightness-110 ${STATUS_COLORS[status] || "border-white/10 bg-white/[0.02]"}`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] text-white/85 truncate">{node.label}</span>
                        {node.task!.priority != null && node.task!.priority > 0 && (
                          <span className="shrink-0 text-[7px] text-white/40">P{node.task!.priority}</span>
                        )}
                      </div>
                      <div className="mt-0.5 text-[8px] text-white/30 truncate">{topic.title}</div>
                      {node.task!.deadline && (
                        <div className="mt-0.5 text-[7px] text-white/35">⏱ {node.task!.deadline}</div>
                      )}
                      {node.tags && node.tags.length > 0 && (
                        <div className="mt-1 flex flex-wrap gap-0.5">
                          {node.tags.slice(0, 3).map((tag, i) => (
                            <span key={i} className="rounded-full border border-white/8 px-1 py-0 text-[6px] text-white/25">{tag}</span>
                          ))}
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
