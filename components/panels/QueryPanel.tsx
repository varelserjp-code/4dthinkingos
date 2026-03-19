import React, { useState, useMemo, useCallback } from "react";
import type { TopicItem } from "../../types";
import type { NodeItem } from "../../types/node";

// ── Filter types ──

type QueryFilters = {
  text: string;
  type: string;
  tense: string;
  layer: string;
  group: string;
  hasEdges: boolean;
  hasExtensions: boolean;
  createdAfter: string;
  createdBefore: string;
  confidenceMin: string;
  confidenceMax: string;
  noteContains: string;
};

type QueryResult = {
  topicId: string;
  topicTitle: string;
  node: NodeItem;
};

const EMPTY_FILTERS: QueryFilters = {
  text: "",
  type: "",
  tense: "",
  layer: "",
  group: "",
  hasEdges: false,
  hasExtensions: false,
  createdAfter: "",
  createdBefore: "",
  confidenceMin: "",
  confidenceMax: "",
  noteContains: "",
};

const NODE_TYPES = ["概念", "感情", "行動", "主張", "疑問", "仮説", "メタファー", "引用", "観測", "定義", "未分類"] as const;
const TENSES = ["過去", "現在", "未来", "不変", "仮定"] as const;

// ── Query logic ──

function matchesText(node: NodeItem, text: string): boolean {
  const lower = text.toLowerCase();
  return (
    node.label.toLowerCase().includes(lower) ||
    node.note.toLowerCase().includes(lower) ||
    node.group.toLowerCase().includes(lower) ||
    node.layer.toLowerCase().includes(lower)
  );
}

function queryNodes(topics: TopicItem[], filters: QueryFilters): QueryResult[] {
  const results: QueryResult[] = [];
  for (const topic of topics) {
    for (const node of topic.nodes) {
      if (filters.text && !matchesText(node, filters.text)) continue;
      if (filters.type && node.type !== filters.type) continue;
      if (filters.tense && node.tense !== filters.tense) continue;
      if (filters.layer && !node.layer.toLowerCase().includes(filters.layer.toLowerCase())) continue;
      if (filters.group && !node.group.toLowerCase().includes(filters.group.toLowerCase())) continue;
      if (filters.hasEdges) {
        const hasEdge = topic.edges.some((e) => e.from === node.id || e.to === node.id);
        if (!hasEdge) continue;
      }
      if (filters.hasExtensions) {
        if (!node.extensions || Object.keys(node.extensions).length === 0) continue;
      }
      if (filters.createdAfter) {
        if (!node.createdAt || node.createdAt < filters.createdAfter) continue;
      }
      if (filters.createdBefore) {
        if (!node.createdAt || node.createdAt > filters.createdBefore) continue;
      }
      if (filters.confidenceMin) {
        const min = parseFloat(filters.confidenceMin);
        if (!isNaN(min) && (node.confidence === undefined || node.confidence < min)) continue;
      }
      if (filters.confidenceMax) {
        const max = parseFloat(filters.confidenceMax);
        if (!isNaN(max) && (node.confidence === undefined || node.confidence > max)) continue;
      }
      if (filters.noteContains) {
        if (!node.note.toLowerCase().includes(filters.noteContains.toLowerCase())) continue;
      }
      results.push({ topicId: topic.id, topicTitle: topic.title, node });
    }
  }
  return results;
}

function hasActiveFilter(filters: QueryFilters): boolean {
  return (
    filters.text !== "" ||
    filters.type !== "" ||
    filters.tense !== "" ||
    filters.layer !== "" ||
    filters.group !== "" ||
    filters.hasEdges ||
    filters.hasExtensions ||
    filters.createdAfter !== "" ||
    filters.createdBefore !== "" ||
    filters.confidenceMin !== "" ||
    filters.confidenceMax !== "" ||
    filters.noteContains !== ""
  );
}

// ── Styles ──

const inputStyle: React.CSSProperties = {
  background: "var(--tw-bg-input)",
  borderColor: "var(--tw-border)",
  color: "var(--tw-text)",
  fontSize: "9px",
};

const labelStyle: React.CSSProperties = {
  color: "var(--tw-text-dim)",
  fontSize: "8px",
  marginBottom: "1px",
};

const selectStyle: React.CSSProperties = {
  ...inputStyle,
  appearance: "auto" as React.CSSProperties["appearance"],
};

// ── Component ──

export function QueryPanel({
  topics,
  onSelectNode,
  lang = "ja",
}: {
  topics: TopicItem[];
  onSelectNode: (topicId: string, nodeId: string) => void;
  lang?: "ja" | "en";
}) {
  const [filters, setFilters] = useState<QueryFilters>({ ...EMPTY_FILTERS });
  const [executedFilters, setExecutedFilters] = useState<QueryFilters | null>(null);

  const results: QueryResult[] = useMemo(() => {
    if (!executedFilters || !hasActiveFilter(executedFilters)) return [];
    return queryNodes(topics, executedFilters);
  }, [executedFilters, topics]);

  const handleSearch = useCallback(() => {
    setExecutedFilters({ ...filters });
  }, [filters]);

  const handleClear = useCallback(() => {
    setFilters({ ...EMPTY_FILTERS });
    setExecutedFilters(null);
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleSearch();
      }
    },
    [handleSearch],
  );

  const updateFilter = useCallback(<K extends keyof QueryFilters>(key: K, value: QueryFilters[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const ja = lang === "ja";

  return (
    <div style={{ fontSize: "9px" }}>
      {/* Filter grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px 6px" }}>
        {/* Text search - full width */}
        <div style={{ gridColumn: "1 / -1" }}>
          <div style={labelStyle}>{ja ? "テキスト検索" : "Text search"}</div>
          <input
            type="text"
            value={filters.text}
            onChange={(e) => updateFilter("text", e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={ja ? "ラベル, メモ, グループ, レイヤー..." : "label, note, group, layer..."}
            className="w-full rounded border px-1.5 py-0.5"
            style={inputStyle}
          />
        </div>

        {/* Type */}
        <div>
          <div style={labelStyle}>{ja ? "タイプ" : "Type"}</div>
          <select
            value={filters.type}
            onChange={(e) => updateFilter("type", e.target.value)}
            className="w-full rounded border px-1 py-0.5"
            style={selectStyle}
          >
            <option value="">{ja ? "-- 全て --" : "-- All --"}</option>
            {NODE_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        {/* Tense */}
        <div>
          <div style={labelStyle}>{ja ? "時制" : "Tense"}</div>
          <select
            value={filters.tense}
            onChange={(e) => updateFilter("tense", e.target.value)}
            className="w-full rounded border px-1 py-0.5"
            style={selectStyle}
          >
            <option value="">{ja ? "-- 全て --" : "-- All --"}</option>
            {TENSES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        {/* Layer */}
        <div>
          <div style={labelStyle}>{ja ? "レイヤー" : "Layer"}</div>
          <input
            type="text"
            value={filters.layer}
            onChange={(e) => updateFilter("layer", e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={ja ? "部分一致" : "partial match"}
            className="w-full rounded border px-1.5 py-0.5"
            style={inputStyle}
          />
        </div>

        {/* Group */}
        <div>
          <div style={labelStyle}>{ja ? "グループ" : "Group"}</div>
          <input
            type="text"
            value={filters.group}
            onChange={(e) => updateFilter("group", e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={ja ? "部分一致" : "partial match"}
            className="w-full rounded border px-1.5 py-0.5"
            style={inputStyle}
          />
        </div>

        {/* Has edges */}
        <div style={{ display: "flex", alignItems: "center", gap: "4px", paddingTop: "2px" }}>
          <input
            type="checkbox"
            checked={filters.hasEdges}
            onChange={(e) => updateFilter("hasEdges", e.target.checked)}
            style={{ accentColor: "var(--tw-accent)" }}
          />
          <span style={{ color: "var(--tw-text-dim)", fontSize: "8px" }}>{ja ? "エッジあり" : "Has edges"}</span>
        </div>

        {/* Has extensions */}
        <div style={{ display: "flex", alignItems: "center", gap: "4px", paddingTop: "2px" }}>
          <input
            type="checkbox"
            checked={filters.hasExtensions}
            onChange={(e) => updateFilter("hasExtensions", e.target.checked)}
            style={{ accentColor: "var(--tw-accent)" }}
          />
          <span style={{ color: "var(--tw-text-dim)", fontSize: "8px" }}>{ja ? "拡張あり" : "Has extensions"}</span>
        </div>

        {/* Created after */}
        <div>
          <div style={labelStyle}>{ja ? "作成日 (以降)" : "Created after"}</div>
          <input
            type="date"
            value={filters.createdAfter}
            onChange={(e) => updateFilter("createdAfter", e.target.value)}
            className="w-full rounded border px-1 py-0.5"
            style={inputStyle}
          />
        </div>

        {/* Created before */}
        <div>
          <div style={labelStyle}>{ja ? "作成日 (以前)" : "Created before"}</div>
          <input
            type="date"
            value={filters.createdBefore}
            onChange={(e) => updateFilter("createdBefore", e.target.value)}
            className="w-full rounded border px-1 py-0.5"
            style={inputStyle}
          />
        </div>

        {/* Confidence min */}
        <div>
          <div style={labelStyle}>{ja ? "確信度 (最小)" : "Confidence min"}</div>
          <input
            type="number"
            value={filters.confidenceMin}
            onChange={(e) => updateFilter("confidenceMin", e.target.value)}
            onKeyDown={handleKeyDown}
            min="0"
            max="1"
            step="0.1"
            placeholder="0.0"
            className="w-full rounded border px-1.5 py-0.5"
            style={inputStyle}
          />
        </div>

        {/* Confidence max */}
        <div>
          <div style={labelStyle}>{ja ? "確信度 (最大)" : "Confidence max"}</div>
          <input
            type="number"
            value={filters.confidenceMax}
            onChange={(e) => updateFilter("confidenceMax", e.target.value)}
            onKeyDown={handleKeyDown}
            min="0"
            max="1"
            step="0.1"
            placeholder="1.0"
            className="w-full rounded border px-1.5 py-0.5"
            style={inputStyle}
          />
        </div>

        {/* Note contains - full width */}
        <div style={{ gridColumn: "1 / -1" }}>
          <div style={labelStyle}>{ja ? "メモ検索" : "Note contains"}</div>
          <input
            type="text"
            value={filters.noteContains}
            onChange={(e) => updateFilter("noteContains", e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={ja ? "メモ内テキスト..." : "text in note..."}
            className="w-full rounded border px-1.5 py-0.5"
            style={inputStyle}
          />
        </div>
      </div>

      {/* Action buttons */}
      <div style={{ display: "flex", gap: "4px", marginTop: "6px", alignItems: "center" }}>
        <button
          onClick={handleSearch}
          className="rounded border px-3 py-1"
          style={{
            borderColor: "var(--tw-accent)",
            color: "var(--tw-accent)",
            background: "var(--tw-bg-card)",
            fontSize: "9px",
            fontWeight: 600,
          }}
        >
          {ja ? "検索" : "Search"}
        </button>
        <button
          onClick={handleClear}
          className="rounded border px-2 py-1"
          style={{
            borderColor: "var(--tw-border)",
            color: "var(--tw-text-dim)",
            background: "var(--tw-bg-card)",
            fontSize: "8px",
          }}
        >
          {ja ? "クリア" : "Clear"}
        </button>
        {executedFilters && hasActiveFilter(executedFilters) && (
          <span style={{ color: "var(--tw-text-muted)", fontSize: "8px", marginLeft: "auto" }}>
            {results.length} {ja ? "件" : "results"}
          </span>
        )}
      </div>

      {/* Results list */}
      {executedFilters && hasActiveFilter(executedFilters) && (
        <div
          style={{
            maxHeight: "400px",
            overflowY: "auto",
            marginTop: "6px",
          }}
        >
          {results.length === 0 ? (
            <div
              style={{
                color: "var(--tw-text-muted)",
                fontSize: "8px",
                textAlign: "center",
                padding: "8px 0",
              }}
            >
              {ja ? "該当なし" : "No results"}
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              {results.map((r) => (
                <div
                  key={`${r.topicId}-${r.node.id}`}
                  onClick={() => onSelectNode(r.topicId, r.node.id)}
                  className="rounded border cursor-pointer transition-colors"
                  style={{
                    borderColor: "var(--tw-border)",
                    background: "var(--tw-bg-card)",
                    padding: "4px 6px",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLDivElement).style.borderColor = "var(--tw-accent)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLDivElement).style.borderColor = "var(--tw-border)";
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                    <span
                      style={{
                        color: "var(--tw-text)",
                        fontSize: "9px",
                        flex: 1,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {r.node.label}
                    </span>
                    <span
                      style={{
                        fontSize: "7px",
                        borderRadius: "3px",
                        padding: "0 4px",
                        background: "var(--tw-accent, #f59e0b)20",
                        color: "var(--tw-accent, #f59e0b)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {r.node.type}
                    </span>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      marginTop: "1px",
                    }}
                  >
                    <span style={{ color: "var(--tw-text-muted)", fontSize: "7px" }}>
                      {r.topicTitle}
                    </span>
                    {r.node.createdAt && (
                      <span style={{ color: "var(--tw-text-muted)", fontSize: "7px", marginLeft: "auto" }}>
                        {r.node.createdAt.slice(0, 10)}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
