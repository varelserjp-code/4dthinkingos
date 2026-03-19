import React, { useState, useMemo } from "react";
import type { SmartFolder, TopicItem, NodeItem } from "../../types";

export interface SmartFolderPanelProps {
  folders: SmartFolder[];
  topics: TopicItem[];
  onAddFolder: (folder: SmartFolder) => void;
  onDeleteFolder: (id: string) => void;
  onSelectFolder: (folder: SmartFolder) => void;
  lang?: "ja" | "en";
}

const BUILTIN_FOLDERS: SmartFolder[] = [
  { id: "__builtin_inbox", label: "未整理 Inbox", builtin: true, filter: { intakeStatus: "inbox" } },
  { id: "__builtin_staging", label: "ステージング", builtin: true, filter: { intakeStatus: "staging" } },
  { id: "__builtin_review", label: "要レビュー", builtin: true, filter: { workStatus: "review" } },
  { id: "__builtin_recent", label: "最近更新", builtin: true, filter: { staleDays: 7 } },
  { id: "__builtin_low_conf", label: "低確信度", builtin: true, filter: { lowConfidence: 0.3 } },
  { id: "__builtin_unverified", label: "未検証", builtin: true, filter: { evidenceBasis: "unverified" } },
  { id: "__builtin_hold", label: "保留中", builtin: true, filter: { workStatus: "hold" } },
  { id: "__builtin_orphan", label: "孤立ノード", builtin: true, filter: { hasEdges: false } },
  { id: "__builtin_unprocessed", label: "未処理", builtin: true, filter: { workStatus: "unprocessed" } },
  { id: "__builtin_archive", label: "アーカイブ", builtin: true, filter: { intakeStatus: "archive" } },
];

function matchesFilter(node: NodeItem, topic: TopicItem, filter: SmartFolder["filter"]): boolean {
  if (filter.intakeStatus && node.intakeStatus !== filter.intakeStatus) return false;
  if (filter.workStatus && node.workStatus !== filter.workStatus) return false;
  if (filter.type && node.type !== filter.type) return false;
  if (filter.hasEdges === true) {
    const hasEdge = topic.edges.some((e) => e.from === node.id || e.to === node.id);
    if (!hasEdge) return false;
  }
  if (filter.hasEdges === false) {
    const hasEdge = topic.edges.some((e) => e.from === node.id || e.to === node.id);
    if (hasEdge) return false;
  }
  if (filter.lowConfidence != null && (node.confidence ?? 1) > filter.lowConfidence) return false;
  if (filter.evidenceBasis && node.evidenceBasis !== filter.evidenceBasis) return false;
  if (filter.staleDays != null) {
    const updated = new Date(node.updatedAt || node.createdAt || "").getTime();
    if (isNaN(updated)) return false;
    const daysAgo = (Date.now() - updated) / 86400000;
    // For "最近更新" builtin: staleDays=7 means updated WITHIN 7 days (inverted)
    // For general stale: not updated within N days
    // We detect the "recent" builtin by checking if daysAgo < staleDays means NOT stale
    if (daysAgo > filter.staleDays) return false;
  }
  if (filter.textMatch) {
    const lc = filter.textMatch.toLowerCase();
    if (!node.label.toLowerCase().includes(lc) && !node.note.toLowerCase().includes(lc)) return false;
  }
  if (filter.hasExtensions === true) {
    if (!node.extensions || Object.keys(node.extensions).length === 0) return false;
  }
  if (filter.hasExtensions === false) {
    if (node.extensions && Object.keys(node.extensions).length > 0) return false;
  }
  return true;
}

function countMatches(topics: TopicItem[], filter: SmartFolder["filter"]): number {
  let count = 0;
  for (const topic of topics) {
    for (const node of topic.nodes) {
      if (matchesFilter(node, topic, filter)) count++;
    }
  }
  return count;
}

export function SmartFolderPanel({
  folders,
  topics,
  onAddFolder,
  onDeleteFolder,
  onSelectFolder,
  lang = "ja",
}: SmartFolderPanelProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newLabel, setNewLabel] = useState("");

  const allFolders = useMemo(() => {
    const custom = folders.filter((f) => !f.builtin);
    return [...BUILTIN_FOLDERS, ...custom];
  }, [folders]);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const folder of allFolders) {
      map.set(folder.id, countMatches(topics, folder.filter));
    }
    return map;
  }, [allFolders, topics]);

  const handleAdd = () => {
    if (!newLabel.trim()) return;
    const folder: SmartFolder = {
      id: `sf_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      label: newLabel.trim(),
      filter: {},
    };
    onAddFolder(folder);
    setNewLabel("");
    setShowAddForm(false);
  };

  return (
    <div>
      {/* Folder list */}
      <div style={{ maxHeight: 400, overflowY: "auto" }}>
        {allFolders.map((folder) => {
          const count = counts.get(folder.id) ?? 0;
          return (
            <div
              key={folder.id}
              onClick={() => onSelectFolder(folder)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 4,
                padding: "2px 4px",
                marginBottom: 1,
                borderRadius: 3,
                background: "var(--tw-bg-card, #1e1e30)",
                fontSize: 9,
                cursor: "pointer",
              }}
            >
              <span
                style={{
                  flexShrink: 0,
                  width: 14,
                  textAlign: "center",
                  fontSize: 10,
                  color: folder.builtin ? "var(--tw-accent, #f59e0b)" : "var(--tw-text, #ccc)",
                }}
              >
                {folder.builtin ? "\u229E" : "\u25A1"}
              </span>
              <span
                style={{
                  flex: 1,
                  minWidth: 0,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  color: "var(--tw-text, #ccc)",
                }}
              >
                {folder.label}
              </span>
              <span
                style={{
                  flexShrink: 0,
                  minWidth: 18,
                  textAlign: "center",
                  fontSize: 8,
                  padding: "0 3px",
                  borderRadius: 6,
                  background: count > 0 ? "var(--tw-accent, #f59e0b)30" : "transparent",
                  color: count > 0 ? "var(--tw-accent, #f59e0b)" : "var(--tw-text-muted, #555)",
                }}
              >
                {count}
              </span>
              {!folder.builtin && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteFolder(folder.id);
                  }}
                  style={{
                    flexShrink: 0,
                    width: 14,
                    height: 14,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 9,
                    border: "none",
                    background: "transparent",
                    color: "var(--tw-text-muted, #555)",
                    cursor: "pointer",
                    borderRadius: 2,
                  }}
                  title={lang === "ja" ? "削除" : "Delete"}
                >
                  x
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Add custom folder */}
      {showAddForm ? (
        <div style={{ marginTop: 4, display: "flex", gap: 2 }}>
          <input
            autoFocus
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleAdd();
              if (e.key === "Escape") setShowAddForm(false);
            }}
            placeholder={lang === "ja" ? "フォルダ名" : "Folder name"}
            style={{
              flex: 1,
              fontSize: 9,
              padding: "2px 4px",
              background: "transparent",
              border: "1px solid var(--tw-border, #333)",
              borderRadius: 3,
              color: "var(--tw-text, #ccc)",
              outline: "none",
            }}
          />
          <button
            onClick={handleAdd}
            style={{
              fontSize: 9,
              padding: "2px 6px",
              border: "1px solid var(--tw-border, #333)",
              borderRadius: 3,
              background: "var(--tw-accent, #f59e0b)20",
              color: "var(--tw-accent, #f59e0b)",
              cursor: "pointer",
            }}
          >
            OK
          </button>
        </div>
      ) : (
        <button
          onClick={() => setShowAddForm(true)}
          style={{
            width: "100%",
            marginTop: 4,
            padding: "3px 6px",
            fontSize: 9,
            border: "1px solid var(--tw-border, #333)",
            borderRadius: 4,
            background: "var(--tw-accent, #f59e0b)20",
            color: "var(--tw-accent, #f59e0b)",
            cursor: "pointer",
          }}
        >
          + {lang === "ja" ? "カスタムフォルダ追加" : "Add Custom Folder"}
        </button>
      )}

      {/* Count */}
      <div style={{ marginTop: 4, fontSize: 7, textAlign: "right", color: "var(--tw-text-muted, #555)" }}>
        {allFolders.length} {lang === "ja" ? "フォルダ" : "folders"}
      </div>
    </div>
  );
}
