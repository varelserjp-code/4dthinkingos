import React, { useState, useMemo } from "react";
import type { JournalEntry, TopicItem } from "../../types";
import { Input } from "../ui/Input";
import { TextArea } from "../ui/TextArea";
import { Button } from "../ui/Button";
import { FieldLabel } from "../ui/FieldLabel";
import { Section } from "../ui/Section";

type FlatNode = { id: string; label: string; topicTitle: string; topicId: string };

export function JournalView({ journals, selectedDate, onChangeDate, todayEntry, onUpdateEntry, onDeleteEntry, topics, onSelectTopic }: {
  journals: JournalEntry[];
  selectedDate: string;
  onChangeDate: (date: string) => void;
  todayEntry: JournalEntry | null;
  onUpdateEntry: (patch: Partial<JournalEntry>) => void;
  onDeleteEntry: (date: string) => void;
  topics?: TopicItem[];
  onSelectTopic?: (topicId: string, nodeId: string | null) => void;
}) {
  const recentEntries = journals.slice(0, 30);
  const [nodeSearchQuery, setNodeSearchQuery] = useState("");

  // Flatten all nodes for search
  const allNodes: FlatNode[] = useMemo(() => {
    if (!topics) return [];
    const flat: FlatNode[] = [];
    topics.forEach((t) => t.nodes.forEach((n) => flat.push({ id: n.id, label: n.label, topicTitle: t.title, topicId: t.id })));
    return flat;
  }, [topics]);

  const searchResults = useMemo(() => {
    if (!nodeSearchQuery.trim()) return [];
    const q = nodeSearchQuery.toLowerCase();
    return allNodes.filter((n) => n.label.toLowerCase().includes(q)).slice(0, 10);
  }, [nodeSearchQuery, allNodes]);

  const linkedNodeIds = todayEntry?.linkedNodeIds || [];
  const linkedNodes = allNodes.filter((n) => linkedNodeIds.includes(n.id));

  const addLinkedNode = (nodeId: string) => {
    if (linkedNodeIds.includes(nodeId)) return;
    onUpdateEntry({ linkedNodeIds: [...linkedNodeIds, nodeId] });
    setNodeSearchQuery("");
  };

  const removeLinkedNode = (nodeId: string) => {
    onUpdateEntry({ linkedNodeIds: linkedNodeIds.filter((id) => id !== nodeId) });
  };

  return (
    <div className="absolute inset-0 overflow-auto bg-[#020202] p-4">
      <div className="mx-auto max-w-[640px]">
        <div className="text-[10px] uppercase tracking-wider text-white/30 mb-3">Journal</div>

        {/* Date picker + navigation */}
        <div className="flex items-center gap-2 mb-4">
          <Button onClick={() => {
            const d = new Date(selectedDate);
            d.setDate(d.getDate() - 1);
            onChangeDate(d.toISOString().split("T")[0]);
          }}>←</Button>
          <Input type="date" value={selectedDate} onChange={(e) => onChangeDate(e.target.value)} />
          <Button onClick={() => {
            const d = new Date(selectedDate);
            d.setDate(d.getDate() + 1);
            onChangeDate(d.toISOString().split("T")[0]);
          }}>→</Button>
          <Button onClick={() => onChangeDate(new Date().toISOString().split("T")[0])}>Today</Button>
        </div>

        {/* Entry editor */}
        <div className="rounded-lg border border-white/10 bg-white/[0.02] p-3">
          <div className="text-[12px] text-white/80 mb-2">{selectedDate}</div>
          <div className="mb-2">
            <FieldLabel>Body</FieldLabel>
            <TextArea
              rows={8}
              value={todayEntry?.body || ""}
              placeholder="Write your journal entry..."
              onChange={(e) => onUpdateEntry({ body: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-2 mb-2">
            <div>
              <FieldLabel>Mood</FieldLabel>
              <Input
                value={todayEntry?.mood || ""}
                placeholder="How are you feeling?"
                onChange={(e) => onUpdateEntry({ mood: e.target.value })}
              />
            </div>
            <div>
              <FieldLabel>Tags</FieldLabel>
              <Input
                value={(todayEntry?.tags || []).join(", ")}
                placeholder="tag1, tag2"
                onChange={(e) => onUpdateEntry({ tags: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })}
              />
            </div>
          </div>

          {/* Linked Nodes */}
          {topics && (
            <Section title={`Linked Nodes (${linkedNodes.length})`} defaultOpen={linkedNodes.length > 0}>
              {/* Node search */}
              <div className="relative">
                <Input
                  value={nodeSearchQuery}
                  placeholder="Search nodes to link..."
                  onChange={(e) => setNodeSearchQuery(e.target.value)}
                />
                {searchResults.length > 0 && (
                  <div className="absolute left-0 right-0 top-full z-10 mt-0.5 rounded-md border border-white/10 bg-[#111] max-h-[120px] overflow-auto">
                    {searchResults.map((n) => (
                      <button
                        key={n.id}
                        onClick={() => addLinkedNode(n.id)}
                        className="w-full px-2 py-1 text-left text-[9px] hover:bg-white/10 transition-colors"
                      >
                        <span className="text-white/70">{n.label}</span>
                        <span className="ml-1 text-[7px] text-white/30">({n.topicTitle})</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {/* Linked node list */}
              {linkedNodes.length > 0 && (
                <div className="mt-1 space-y-0.5">
                  {linkedNodes.map((n) => (
                    <div key={n.id} className="flex items-center justify-between rounded-md border border-white/8 bg-white/[0.02] px-2 py-0.5">
                      <button
                        onClick={() => onSelectTopic?.(n.topicId, n.id)}
                        className="text-[9px] text-blue-300/70 hover:text-blue-200 truncate"
                      >
                        {n.label}
                        <span className="ml-1 text-[7px] text-white/25">({n.topicTitle})</span>
                      </button>
                      <button
                        onClick={() => removeLinkedNode(n.id)}
                        className="text-[8px] text-red-400/40 hover:text-red-300 ml-1"
                      >×</button>
                    </div>
                  ))}
                </div>
              )}
            </Section>
          )}

          {todayEntry && (
            <div className="flex items-center justify-between mt-2">
              <div className="text-[7px] text-white/25">
                created: {new Date(todayEntry.createdAt).toLocaleString()} / updated: {new Date(todayEntry.updatedAt).toLocaleString()}
              </div>
              <Button danger onClick={() => onDeleteEntry(selectedDate)}>Delete</Button>
            </div>
          )}
        </div>

        {/* Recent entries */}
        {recentEntries.length > 0 && (
          <div className="mt-4">
            <div className="text-[9px] uppercase tracking-wider text-white/30 mb-2">Recent Entries</div>
            <div className="space-y-1">
              {recentEntries.map((entry) => (
                <button
                  key={entry.id}
                  onClick={() => onChangeDate(entry.date)}
                  className={`w-full rounded-md border px-3 py-2 text-left transition-colors ${entry.date === selectedDate ? "border-white/40 bg-white/10" : "border-white/6 bg-white/[0.02] hover:bg-white/[0.04]"}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-white/70">{entry.date}</span>
                    <div className="flex items-center gap-2">
                      {entry.linkedNodeIds && entry.linkedNodeIds.length > 0 && (
                        <span className="text-[7px] text-blue-300/40">{entry.linkedNodeIds.length} nodes</span>
                      )}
                      <span className="text-[8px] text-white/30">{entry.mood || ""}</span>
                    </div>
                  </div>
                  <div className="mt-0.5 text-[9px] text-white/40 truncate">{entry.body.substring(0, 80) || "(empty)"}</div>
                  {entry.tags && entry.tags.length > 0 && (
                    <div className="mt-0.5 flex gap-1">
                      {entry.tags.slice(0, 4).map((tag, i) => (
                        <span key={i} className="rounded-full border border-white/8 px-1 py-0 text-[6px] text-white/30">{tag}</span>
                      ))}
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
