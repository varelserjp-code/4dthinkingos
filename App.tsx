import React, { useState, useMemo, useCallback } from "react";
import { AppProvider } from "./hooks/AppContext";
import type { TopicItem } from "./types";
import { UI_TEXT } from "./constants/ui-text";
import { PRESETS, PRESET_GUIDES } from "./constants/presets";
import { STORAGE_BACKUP_KEY } from "./constants/defaults";
import { safeReadStorage } from "./storage/read-write";
import { parsePersistEnvelope } from "./storage/envelope";
import { normalizeState } from "./normalize/state";
import { normalizeNodeToSphere } from "./projection/sphere";
import { computePageRank } from "./pagerank/compute";
import { collectUniqueNodeFieldValues, filterTopicNodes, searchNodesInTopic, buildSphereTopic, selectTopicLinksForTopic } from "./graph-ops/filter";
import { buildHistorySnapshotFrame, appendHistoryFrameToTopic, applyHistoryFrameToTopic, removeHistoryFrameByIdFromTopic } from "./graph-ops/history-ops";
import { applyPresetToTopic, appendSeedBundleToTopic } from "./graph-ops/preset-ops";
import { FILE_IMPORT_ACCEPT } from "./import/file-converters";
import { generateObsidianVault } from "./import/obsidian-export";
import { exportNodesCsv, exportEdgesCsv, downloadCsv } from "./import/csv";
import { VIEW_TYPES, VIEW_LABELS } from "./constants/views";
import type { ViewType } from "./constants/views";

import { useAppState } from "./hooks/useAppState";
import { useSelection } from "./hooks/useSelection";
import { useMultiSelect } from "./hooks/useMultiSelect";
import { useMarkdownIO } from "./hooks/useMarkdownIO";
import { useEdgeEditor } from "./hooks/useEdgeEditor";
import { useTopicLinkEditor } from "./hooks/useTopicLinkEditor";
import { useKeyboard } from "./hooks/useKeyboard";
import { useTopicCrud } from "./hooks/useTopicCrud";
import { useNodeCrud } from "./hooks/useNodeCrud";
import { useEdgeCrud } from "./hooks/useEdgeCrud";
import { useTopicLinkCrud } from "./hooks/useTopicLinkCrud";
import { useBulkOps } from "./hooks/useBulkOps";
import { useJournal } from "./hooks/useJournal";
import { useTheme } from "./hooks/useTheme";
import type { ThemeMode } from "./hooks/useTheme";
import { useEventLog } from "./hooks/useEventLog";

import { Button } from "./components/ui/Button";
import { Select } from "./components/ui/Select";
import { FieldLabel } from "./components/ui/FieldLabel";
import { Section } from "./components/ui/Section";
import { MainViewport } from "./components/MainViewport";
import { TopicListPanel } from "./components/panels/TopicListPanel";
import { RecoveryPanel } from "./components/panels/RecoveryPanel";
import { TopicPanel } from "./components/panels/TopicPanel";
import { SearchFilterPanel } from "./components/panels/SearchFilterPanel";
import { NodePanel } from "./components/panels/NodePanel";
import { HistoryPanel } from "./components/panels/HistoryPanel";
import { NodeNetworkPanel } from "./components/panels/NodeNetworkPanel";
import { TopicLinksPanel } from "./components/panels/TopicLinksPanel";
import { MarkdownJsonPanel } from "./components/panels/MarkdownJsonPanel";
import { PageRankPanel } from "./components/panels/PageRankPanel";
import { MethodSelectorPanel } from "./components/panels/MethodSelectorPanel";
import { EventLogPanel } from "./components/panels/EventLogPanel";
import { TimelineScrubber } from "./components/TimelineScrubber";
import { Minimap } from "./components/Minimap";
import { MultiPaneLayout, SplitModeSelector } from "./components/MultiPaneLayout";
import type { SplitMode, PaneState } from "./components/MultiPaneLayout";
import { BUILTIN_METHODS } from "./constants/builtin-methods";
import { useToast } from "./hooks/useToast";
import { useContextMenu } from "./hooks/useContextMenu";
import { ToastContainer } from "./components/ui/Toast";
import { ContextMenu } from "./components/ui/ContextMenu";
import type { ContextMenuItem } from "./components/ui/ContextMenu";
import { BookmarkPanel } from "./components/panels/BookmarkPanel";
import { QueryPanel } from "./components/panels/QueryPanel";
import { LayoutPresetPanel } from "./components/panels/LayoutPresetPanel";
import { SmartFolderPanel } from "./components/panels/SmartFolderPanel";
import { IntegrityPanel } from "./components/panels/IntegrityPanel";
import { ConversionQueuePanel } from "./components/panels/ConversionQueuePanel";
import { BundlePanel } from "./components/panels/BundlePanel";
import { SuggestionPanel } from "./components/panels/SuggestionPanel";
import type { CanvasBookmark, LayoutPreset, SmartFolder, ConversionItem, BundleItem } from "./types";
import { createBundle, addBundleToState, removeBundleFromState, updateBundleInState, addNodeToBundle, removeNodeFromBundle, addTopicToBundle } from "./graph-ops/bundle-crud";
import { splitNodeInTopic, mergeNodesInTopic } from "./graph-ops/node-split-merge";
import { newId } from "./utils/id";

export function ThoughtWorkbenchCleanApp() {
  const appState = useAppState();
  const { state, stateRef, updateState, updateSelectedTopicState, updateTopicLinksState, mapSelectedMultiNodesState, resetUndoRedoStacks, applyResolvedSelectionState, repairCurrentState } = appState;
  const theme = useTheme();

  const [view, setView] = useState<ViewType>("sphere");
  const [preset, setPreset] = useState("free");
  const [lang, setLang] = useState<"ja" | "en">("ja");
  const [repairMessage, setRepairMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [layerFilter, setLayerFilter] = useState("");
  const [groupFilter, setGroupFilter] = useState("");
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [scrubberCollapsed, setScrubberCollapsed] = useState(true);
  const [splitMode, setSplitMode] = useState<SplitMode>("single");
  const [panes, setPanes] = useState<PaneState[]>([{ view: "sphere" }, { view: "table" }, { view: "network" }]);
  const handlePaneViewChange = useCallback((index: number, v: ViewType) => {
    setPanes((prev) => prev.map((p, i) => i === index ? { ...p, view: v as ViewType } : p));
  }, []);

  const selection = useSelection(state);
  const { selectedTopicId, setSelectedTopicId, selectedNodeId, setSelectedNodeId, selectedTopic, selectedNode, openTopicInSphere, focusNodeInSphere } = selection;

  const multiSelect = useMultiSelect(selectedTopic);
  const { multiNodeIds, setMultiNodeIds, multiNodeIdSet, bulkMessage, setBulkMessage, toggleMultiNode, clearMultiSelection, selectFilteredNodes } = multiSelect;

  const edgeEditor = useEdgeEditor();
  const topicLinkEditor = useTopicLinkEditor();
  const markdownIO = useMarkdownIO();

  const topics = state.topics;
  const topicLinks = state.topicLinks;
  const ui = UI_TEXT[lang];

  const doUpdateSelectedTopic = (updater: (t: TopicItem) => TopicItem) => updateSelectedTopicState(selectedTopicId, updater);
  const setViewStr = (v: string) => setView(v as ViewType);
  const openInSphere = (tid: string, nid: string | null) => openTopicInSphere(tid, nid, stateRef, setViewStr);
  const focusInSphere = (nid: string) => focusNodeInSphere(nid, setViewStr);

  // --- Event Log ---
  const { pushEvent } = useEventLog(stateRef, updateState);

  // --- Extracted CRUD hooks ---
  const topicCrud = useTopicCrud({ topics, selectedTopic, selectedTopicId, updateState, doUpdateSelectedTopic, openInSphere, setSelectedTopicId, setSelectedNodeId, pushEvent });
  const nodeCrud = useNodeCrud({ selectedTopic, selectedNode, doUpdateSelectedTopic, setSelectedNodeId, pushEvent });
  const edgeCrud = useEdgeCrud({ selectedTopic, doUpdateSelectedTopic, edgeEditor, pushEvent });
  const topicLinkCrudOps = useTopicLinkCrud({ selectedTopic, selectedUnresolvedTopicLinks: selectedTopic?.unresolvedTopicLinks || [], updateTopicLinksState, updateState, topicLinkEditor });
  const bulkOps = useBulkOps({ selectedTopic, selectedTopicId, selectedNodeId, setSelectedNodeId, doUpdateSelectedTopic, mapSelectedMultiNodesState, multiNodeIds, setMultiNodeIds, setBulkMessage, edgeEditor });
  const journal = useJournal({ state, updateState });
  const { toasts, showToast } = useToast();
  const { menu: ctxMenu, openMenu: openCtxMenu, closeMenu: closeCtxMenu } = useContextMenu();

  // --- localStorage QuotaExceededError listener ---
  React.useEffect(() => {
    const handler = () => showToast(lang === "ja" ? "ストレージ容量超過: JSON エクスポートでバックアップしてください" : "Storage quota exceeded: please export JSON backup", "error");
    window.addEventListener("storage-quota-exceeded", handler);
    return () => window.removeEventListener("storage-quota-exceeded", handler);
  }, [showToast, lang]);

  // --- Derived data ---
  const selectedTopicLinks = useMemo(() => selectTopicLinksForTopic(selectedTopic, topicLinks), [selectedTopic, topicLinks]);
  const selectedUnresolvedTopicLinks = useMemo(() => selectedTopic?.unresolvedTopicLinks || [], [selectedTopic]);
  const uniqueLayers = useMemo(() => collectUniqueNodeFieldValues(selectedTopic?.nodes, "layer"), [selectedTopic]);
  const uniqueGroups = useMemo(() => collectUniqueNodeFieldValues(selectedTopic?.nodes, "group"), [selectedTopic]);
  const filteredTopic = useMemo(() => filterTopicNodes(selectedTopic, searchQuery, layerFilter, groupFilter), [selectedTopic, searchQuery, layerFilter, groupFilter]);
  const pageRankMap = useMemo(() => computePageRank(selectedTopic), [selectedTopic]);
  const rankedNodes = useMemo(() => [...(selectedTopic?.nodes || [])].sort((a, b) => (pageRankMap.get(b.id) || 0) - (pageRankMap.get(a.id) || 0)).slice(0, 6), [selectedTopic, pageRankMap]);
  const searchResults = useMemo(() => searchNodesInTopic(selectedTopic, searchQuery), [selectedTopic, searchQuery]);
  const sphereTopic = useMemo(() => buildSphereTopic(selectedTopic, filteredTopic), [selectedTopic, filteredTopic]);
  const selectedTopicEdges = useMemo(() => selectedTopic?.edges || [], [selectedTopic]);
  const filteredNodeIds = useMemo(() => filteredTopic?.nodes.map((node) => node.id) || [], [filteredTopic]);
  // 管理法推奨ビュー: アクティブな管理法の recommendedViews を集約
  const recommendedViews = useMemo(() => {
    const set = new Set<string>();
    (selectedTopic?.activeMethods || []).forEach((mid) => {
      const method = BUILTIN_METHODS.find((m) => m.id === mid);
      method?.displayRules?.recommendedViews?.forEach((v) => set.add(v));
    });
    return set;
  }, [selectedTopic]);
  const canUndo = appState.canUndo();
  const canRedo = appState.canRedo();

  // --- Undo / Redo ---
  const undoHandler = useCallback(() => appState.undoState(selectedTopicId, selectedNodeId, setSelectedTopicId, setSelectedNodeId, setRepairMessage), [selectedTopicId, selectedNodeId]);
  const redoHandler = useCallback(() => appState.redoState(selectedTopicId, selectedNodeId, setSelectedTopicId, setSelectedNodeId, setRepairMessage), [selectedTopicId, selectedNodeId]);
  useKeyboard(undoHandler, redoHandler, {
    onEsc: () => {
      if (rightOpen) { setRightOpen(false); return; }
      if (leftOpen) { setLeftOpen(false); return; }
      if (selectedNodeId) { setSelectedNodeId(null); return; }
    },
    onSpace: () => setScrubberCollapsed((v) => !v),
    onFocusSelected: () => {
      if (selectedNodeId && selectedTopic) {
        setView("sphere");
      }
    },
  });

  // --- History ---
  const captureHistoryFrame = () => { if (!selectedTopic) return; doUpdateSelectedTopic((t) => appendHistoryFrameToTopic(t, buildHistorySnapshotFrame(t), 24)); };
  const applyHistoryFrame = (fid: string) => { if (!selectedTopic) return; const f = selectedTopic.history.find((i) => i.id === fid); if (!f) return; doUpdateSelectedTopic((t) => applyHistoryFrameToTopic(t, f)); };
  const deleteHistoryFrame = (fid: string) => doUpdateSelectedTopic((t) => removeHistoryFrameByIdFromTopic(t, fid));

  // --- Presets ---
  const applyPreset = () => doUpdateSelectedTopic((t) => applyPresetToTopic(t, preset));
  const generatePresetSeed = () => doUpdateSelectedTopic((t) => appendSeedBundleToTopic(t, preset));

  // --- Recovery ---
  const restoreFromBackupNow = () => { const backup = parsePersistEnvelope(safeReadStorage(STORAGE_BACKUP_KEY)); if (!backup) { setRepairMessage("backup not found"); return; } const restored = normalizeState(backup.state); resetUndoRedoStacks(); applyResolvedSelectionState(restored, selectedTopicId, selectedNodeId, setSelectedTopicId, setSelectedNodeId); setRepairMessage(`restored ${new Date().toLocaleTimeString()}`); };

  // --- Bookmark CRUD ---
  const addBookmark = useCallback((label: string) => {
    if (!selectedTopicId) return;
    const bm: CanvasBookmark = { id: newId("bm"), label, topicId: selectedTopicId, nodeId: selectedNodeId || undefined, viewType: view, createdAt: new Date().toISOString() };
    updateState((prev) => ({ ...prev, bookmarks: [bm, ...(prev.bookmarks || [])] }));
    showToast(lang === "ja" ? "ブックマーク追加" : "Bookmark added", "success");
  }, [selectedTopicId, selectedNodeId, view, updateState, showToast, lang]);
  const deleteBookmark = useCallback((id: string) => {
    updateState((prev) => ({ ...prev, bookmarks: (prev.bookmarks || []).filter((b) => b.id !== id) }));
  }, [updateState]);
  const renameBookmark = useCallback((id: string, label: string) => {
    updateState((prev) => ({ ...prev, bookmarks: (prev.bookmarks || []).map((b) => b.id === id ? { ...b, label } : b) }));
  }, [updateState]);
  const navigateBookmark = useCallback((bm: CanvasBookmark) => {
    openInSphere(bm.topicId, bm.nodeId || null);
    setView(bm.viewType as ViewType);
    showToast(bm.label, "info");
  }, [openInSphere, showToast]);

  // --- Layout Preset CRUD ---
  const saveLayoutPreset = useCallback((label: string) => {
    const lp: LayoutPreset = { id: newId("lp"), label, splitMode, panes: panes.map((p) => ({ view: p.view })) };
    updateState((prev) => ({ ...prev, layoutPresets: [lp, ...(prev.layoutPresets || [])] }));
    showToast(lang === "ja" ? "レイアウト保存" : "Layout saved", "success");
  }, [splitMode, panes, updateState, showToast, lang]);
  const deleteLayoutPreset = useCallback((id: string) => {
    updateState((prev) => ({ ...prev, layoutPresets: (prev.layoutPresets || []).filter((p) => p.id !== id) }));
  }, [updateState]);
  const applyLayoutPreset = useCallback((preset: LayoutPreset) => {
    setSplitMode(preset.splitMode as SplitMode);
    setPanes(preset.panes.map((p) => ({ view: p.view as ViewType })));
    showToast(preset.label, "info");
  }, [showToast]);

  // --- Smart Folder ---
  const addSmartFolder = useCallback((folder: SmartFolder) => {
    updateState((prev) => ({ ...prev, smartFolders: [folder, ...(prev.smartFolders || [])] }));
  }, [updateState]);
  const deleteSmartFolder = useCallback((id: string) => {
    updateState((prev) => ({ ...prev, smartFolders: (prev.smartFolders || []).filter((f) => f.id !== id) }));
  }, [updateState]);

  // --- Conversion Queue ---
  const addToConversionQueue = useCallback((item: Omit<ConversionItem, "id" | "createdAt">) => {
    const ci: ConversionItem = { ...item, id: newId("cq"), createdAt: new Date().toISOString() };
    updateState((prev) => ({ ...prev, conversionQueue: [ci, ...(prev.conversionQueue || [])] }));
    showToast(lang === "ja" ? "変換キューに追加" : "Added to queue", "success");
  }, [updateState, showToast, lang]);
  const updateConversionStatus = useCallback((id: string, status: ConversionItem["status"]) => {
    updateState((prev) => ({ ...prev, conversionQueue: (prev.conversionQueue || []).map((c) => c.id === id ? { ...c, status } : c) }));
  }, [updateState]);
  const removeFromConversionQueue = useCallback((id: string) => {
    updateState((prev) => ({ ...prev, conversionQueue: (prev.conversionQueue || []).filter((c) => c.id !== id) }));
  }, [updateState]);

  // --- Bundle CRUD ---
  const handleCreateBundle = useCallback((title: string, bundleType: BundleItem["bundleType"]) => {
    const bundle = createBundle(title, bundleType);
    updateState((prev) => addBundleToState(prev, bundle));
    showToast(lang === "ja" ? "Bundle 作成" : "Bundle created", "success");
  }, [updateState, showToast, lang]);
  const handleDeleteBundle = useCallback((id: string) => {
    updateState((prev) => removeBundleFromState(prev, id));
  }, [updateState]);
  const handleUpdateBundle = useCallback((id: string, patch: Partial<BundleItem>) => {
    updateState((prev) => updateBundleInState(prev, id, patch));
  }, [updateState]);
  const handleAddNodeToBundle = useCallback((bundleId: string) => {
    if (!selectedNodeId) return;
    updateState((prev) => addNodeToBundle(prev, bundleId, selectedNodeId));
    showToast(lang === "ja" ? "ノードを Bundle に追加" : "Node added to bundle", "success");
  }, [selectedNodeId, updateState, showToast, lang]);
  const handleAddTopicToBundle = useCallback((bundleId: string) => {
    if (!selectedTopicId) return;
    updateState((prev) => addTopicToBundle(prev, bundleId, selectedTopicId));
    showToast(lang === "ja" ? "球体を Bundle に追加" : "Topic added to bundle", "success");
  }, [selectedTopicId, updateState, showToast, lang]);
  const handleRemoveNodeFromBundle = useCallback((bundleId: string, nodeId: string) => {
    updateState((prev) => removeNodeFromBundle(prev, bundleId, nodeId));
  }, [updateState]);

  // --- Node Split / Merge ---
  const handleSplitNode = useCallback(() => {
    if (!selectedTopic || !selectedNodeId) return;
    const result = splitNodeInTopic(selectedTopic, selectedNodeId);
    if (!result) return;
    doUpdateSelectedTopic(() => result.topic);
    setSelectedNodeId(result.newNodeIds[0]);
    showToast(lang === "ja" ? "ノードを分割しました" : "Node split", "success");
    pushEvent("node:update", { topicId: selectedTopic.id, targetId: selectedNodeId, detail: { action: "split" } });
  }, [selectedTopic, selectedNodeId, doUpdateSelectedTopic, setSelectedNodeId, showToast, lang, pushEvent]);

  const handleMergeNodes = useCallback(() => {
    if (!selectedTopic || multiNodeIds.length !== 2) {
      showToast(lang === "ja" ? "統合には2ノードを選択してください" : "Select exactly 2 nodes to merge", "error");
      return;
    }
    const result = mergeNodesInTopic(selectedTopic, multiNodeIds[0], multiNodeIds[1]);
    if (!result) return;
    doUpdateSelectedTopic(() => result.topic);
    setSelectedNodeId(result.mergedNodeId);
    clearMultiSelection();
    showToast(lang === "ja" ? "ノードを統合しました" : "Nodes merged", "success");
    pushEvent("node:create", { topicId: selectedTopic.id, targetId: result.mergedNodeId, detail: { action: "merge" } });
  }, [selectedTopic, multiNodeIds, doUpdateSelectedTopic, setSelectedNodeId, clearMultiSelection, showToast, lang, pushEvent]);

  // --- Context menu items ---
  const ctxMenuItems = useMemo<ContextMenuItem[]>(() => {
    const node = ctxMenu?.nodeId ? selectedTopic?.nodes.find((n) => n.id === ctxMenu.nodeId) : null;
    if (!node) return [];
    return [
      { label: lang === "ja" ? "フォーカス" : "Focus", icon: "◎", onClick: () => { setSelectedNodeId(node.id); setView("sphere"); } },
      { label: lang === "ja" ? "複製" : "Duplicate", icon: "⧉", onClick: () => nodeCrud.duplicateSelectedNode() },
      { label: lang === "ja" ? "分割" : "Split", icon: "⑂", onClick: handleSplitNode },
      { label: lang === "ja" ? "統合 (2選択)" : "Merge (2 sel)", icon: "⊕", onClick: handleMergeNodes },
      { label: lang === "ja" ? "ブックマーク" : "Bookmark", icon: "★", onClick: () => addBookmark(node.label) },
      { label: "", icon: "", onClick: () => {}, divider: true },
      { label: lang === "ja" ? "削除" : "Delete", icon: "✕", onClick: () => nodeCrud.deleteSelectedNode(), danger: true },
    ];
  }, [ctxMenu, selectedTopic, lang, nodeCrud, addBookmark]);

  // --- Cross-topic node update (for IntakeView etc.) ---
  const updateNodeInTopic = useCallback((topicId: string, nodeId: string, patch: Record<string, unknown>) => {
    updateState((prev) => ({
      ...prev,
      topics: prev.topics.map((t) =>
        t.id === topicId
          ? { ...t, nodes: t.nodes.map((n) => n.id === nodeId ? { ...n, ...patch } : n) }
          : t
      ),
    }));
  }, [updateState]);

  // Build breadcrumb: walk parent chain → folder → topic → node
  const breadcrumbSegments: { label: string; sub?: string; onClick?: () => void }[] = [];
  if (selectedTopic) {
    // Collect ancestor chain
    const ancestors: TopicItem[] = [];
    let current: TopicItem | undefined = selectedTopic;
    while (current?.parentTopicId) {
      const parent = topics.find((t) => t.id === current!.parentTopicId);
      if (!parent || ancestors.includes(parent)) break;
      ancestors.unshift(parent);
      current = parent;
    }
    // Root folder
    const rootFolder = ancestors.length > 0 ? ancestors[0].folder : selectedTopic.folder;
    breadcrumbSegments.push({ label: rootFolder || "---", sub: "folder" });
    // Ancestor spheres
    ancestors.forEach((a) => {
      breadcrumbSegments.push({ label: a.title, sub: "sphere", onClick: () => openInSphere(a.id, a.nodes[0]?.id || null) });
    });
    // Current topic
    breadcrumbSegments.push({ label: selectedTopic.title, sub: "topic", onClick: () => openInSphere(selectedTopic.id, selectedTopic.nodes[0]?.id || null) });
    // Selected node
    if (selectedNode) {
      breadcrumbSegments.push({ label: selectedNode.label, sub: [selectedNode.layer, selectedNode.group].filter(Boolean).join(" / ") || "node" });
    }
  }

  return (
    <AppProvider value={{ state, updateState, showToast, lang, setLang }}>
      {/* Full-screen viewport (single or multi-pane) */}
      <MultiPaneLayout primaryView={view} splitMode={splitMode} panes={panes} onPaneViewChange={handlePaneViewChange} sphereTopic={sphereTopic} selectedNodeId={selectedNodeId} onSelectNode={setSelectedNodeId} onMoveSelectedNode={(pos) => nodeCrud.updateSelectedNode({ position: pos })} topics={topics} topicLinks={topicLinks} selectedTopicId={selectedTopicId} onSelectTopic={(tid, nid) => openInSphere(tid, nid)} onUpdateNode={updateNodeInTopic} journal={journal} leftOpen={leftOpen} rightOpen={rightOpen} leftWidth={theme.settings.leftPanelWidth} rightWidth={theme.settings.rightPanelWidth} lang={lang} />

      {/* Breadcrumb hierarchy path */}
      {breadcrumbSegments.length > 0 && (
        <div className="absolute top-2 left-1/2 -translate-x-1/2 z-20 flex items-center gap-0 pointer-events-auto">
          {breadcrumbSegments.map((seg, i) => (
            <React.Fragment key={i}>
              {i > 0 && (
                <svg width="24" height="16" className="shrink-0 opacity-40">
                  <line x1="2" y1="8" x2="22" y2="8" stroke="currentColor" strokeWidth="1" />
                  <circle cx="22" cy="8" r="2" fill="currentColor" />
                </svg>
              )}
              <button
                onClick={seg.onClick}
                className={`shrink-0 flex flex-col items-center rounded-md border backdrop-blur-sm px-2.5 py-1 ${seg.onClick ? "cursor-pointer" : "cursor-default"}`}
                style={{ borderColor: "var(--tw-border)", background: "var(--tw-bg-panel)" }}
              >
                <span className="text-[7px] uppercase tracking-wider" style={{ color: "var(--tw-text-muted)" }}>{seg.sub}</span>
                <span className="text-[10px] max-w-[100px] truncate" style={{ color: "var(--tw-text)" }}>{seg.label}</span>
              </button>
            </React.Fragment>
          ))}
        </div>
      )}

      {/* Left toggle button */}
      <button onClick={() => setLeftOpen((v) => !v)} className="absolute top-2 left-2 z-30 flex h-7 w-7 items-center justify-center rounded-md border backdrop-blur-sm transition-colors" style={{ borderColor: "var(--tw-border)", background: "var(--tw-bg-panel)" }} title={leftOpen ? "Hide panel" : "Show panel"}>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
          {leftOpen ? (<><line x1="3" y1="3" x2="3" y2="11" /><line x1="6" y1="3" x2="11" y2="7" /><line x1="6" y1="11" x2="11" y2="7" /></>) : (<><line x1="3" y1="3" x2="3" y2="11" /><line x1="11" y1="3" x2="6" y2="7" /><line x1="11" y1="11" x2="6" y2="7" /></>)}
        </svg>
      </button>

      {/* Right toggle button */}
      <button onClick={() => setRightOpen((v) => !v)} className="absolute top-2 right-2 z-30 flex h-7 w-7 items-center justify-center rounded-md border backdrop-blur-sm transition-colors" style={{ borderColor: "var(--tw-border)", background: "var(--tw-bg-panel)" }} title={rightOpen ? "Hide panel" : "Show panel"}>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
          {rightOpen ? (<><line x1="11" y1="3" x2="11" y2="11" /><line x1="8" y1="3" x2="3" y2="7" /><line x1="8" y1="11" x2="3" y2="7" /></>) : (<><line x1="11" y1="3" x2="11" y2="11" /><line x1="3" y1="3" x2="8" y2="7" /><line x1="3" y1="11" x2="8" y2="7" /></>)}
        </svg>
      </button>

      {/* Left sidebar - floating overlay */}
      <aside className={`absolute top-0 bottom-0 z-10 overflow-auto rounded-r-[16px] border-r backdrop-blur-sm p-1.5 transition-transform duration-200 ${leftOpen ? "translate-x-0 left-0" : "-translate-x-full left-0"}`} style={{ width: `${theme.settings.leftPanelWidth}px`, background: "var(--tw-bg-panel)", borderColor: "var(--tw-border)", ...theme.panelZoom }}>
          <div className="text-[8px] uppercase tracking-[0.14em]" style={{ color: "var(--tw-text-muted)" }}>Workbench</div>
          <div className="mt-0.5 text-[11px]" style={{ color: "var(--tw-text)" }}>Thought Map</div>
          <div className="mt-2 grid grid-cols-3 gap-1">
            <Button onClick={topicCrud.addTopic} className="w-full">+ Topic</Button>
            <Button onClick={topicCrud.addChildTopic} className="w-full">+ Child</Button>
            <Button onClick={nodeCrud.addNode} className="w-full">+ Node</Button>
          </div>
          <div className="mt-1.5 grid grid-cols-2 gap-1.5">
            <Button onClick={topicCrud.duplicateSelectedTopic} className="w-full">copy</Button>
            <Button danger onClick={topicCrud.deleteSelectedTopic} className="w-full">del</Button>
          </div>
          <TopicListPanel topics={topics} selectedTopicId={selectedTopicId} onSelectTopic={(tid, nid) => openInSphere(tid, nid)} />
          <Section title="Settings" defaultOpen={false}>
            <div><FieldLabel>{ui.language}</FieldLabel><div className="grid grid-cols-2 gap-1.5"><Button active={lang === "ja"} onClick={() => setLang("ja")} className="w-full">JA</Button><Button active={lang === "en"} onClick={() => setLang("en")} className="w-full">EN</Button></div></div>
            <div className="mt-1.5"><FieldLabel>View</FieldLabel><Select value={view} onChange={(e) => setView(e.target.value as ViewType)}>{VIEW_TYPES.map((v) => <option key={v} value={v}>{VIEW_LABELS[v].icon} {VIEW_LABELS[v][lang]}{recommendedViews.has(v) ? " ★" : ""}</option>)}</Select></div>
            <div className="mt-1.5"><FieldLabel>{lang === "ja" ? "画面分割" : "Split"}</FieldLabel><SplitModeSelector splitMode={splitMode} onChangeSplitMode={setSplitMode} lang={lang} /></div>
            <div className="mt-1.5"><FieldLabel>{lang === "ja" ? "テーマ" : "Theme"}</FieldLabel><div className="grid grid-cols-3 gap-1"><Button active={theme.settings.mode === "dark"} onClick={() => theme.setSettings({ mode: "dark" })} className="w-full">Dark</Button><Button active={theme.settings.mode === "light"} onClick={() => theme.setSettings({ mode: "light" })} className="w-full">Light</Button><Button active={theme.settings.mode === "midnight"} onClick={() => theme.setSettings({ mode: "midnight" })} className="w-full">Night</Button></div></div>
            <div className="mt-1.5"><FieldLabel>{lang === "ja" ? `文字サイズ (${Math.round(theme.settings.fontSize * 100)}%)` : `Font Size (${Math.round(theme.settings.fontSize * 100)}%)`}</FieldLabel><input type="range" min="0.8" max="1.4" step="0.05" value={theme.settings.fontSize} onChange={(e) => theme.setSettings({ fontSize: Number(e.target.value) })} className="w-full accent-blue-400" /></div>
            <div className="mt-1.5"><FieldLabel>{lang === "ja" ? `左パネル幅 (${theme.settings.leftPanelWidth}px)` : `Left Panel (${theme.settings.leftPanelWidth}px)`}</FieldLabel><input type="range" min="120" max="300" step="4" value={theme.settings.leftPanelWidth} onChange={(e) => theme.setSettings({ leftPanelWidth: Number(e.target.value) })} className="w-full accent-blue-400" /></div>
            <div className="mt-1.5"><FieldLabel>{lang === "ja" ? `右パネル幅 (${theme.settings.rightPanelWidth}px)` : `Right Panel (${theme.settings.rightPanelWidth}px)`}</FieldLabel><input type="range" min="200" max="500" step="4" value={theme.settings.rightPanelWidth} onChange={(e) => theme.setSettings({ rightPanelWidth: Number(e.target.value) })} className="w-full accent-blue-400" /></div>
          </Section>
          <Section title="Preset" defaultOpen={false}>
            <Select value={preset} onChange={(e) => setPreset(e.target.value)}>{PRESETS.map((v) => <option key={v} value={v}>{v}</option>)}</Select>
            <div className="mt-1.5 grid grid-cols-2 gap-1.5"><Button onClick={applyPreset} className="w-full">{ui.apply}</Button><Button onClick={generatePresetSeed} className="w-full">{ui.seed}</Button></div>
            <div className="mt-1.5 rounded-md border border-white/8 bg-black/20 px-2 py-1.5 text-[9px] leading-4 text-white/58"><div className="mb-1 text-white/74">{ui.presetGuide}</div>{PRESET_GUIDES[preset]?.[lang] || PRESET_GUIDES.free[lang]}</div>
          </Section>
          <Section title="Recovery" defaultOpen={false}>
            <div className="grid grid-cols-2 gap-1.5">
              <Button active={canUndo} onClick={undoHandler} className="w-full">undo</Button>
              <Button active={canRedo} onClick={redoHandler} className="w-full">redo</Button>
            </div>
            <div className="mt-1.5 grid grid-cols-2 gap-1.5">
              <Button onClick={() => repairCurrentState(setRepairMessage)} className="w-full">repair</Button>
              <Button onClick={restoreFromBackupNow} className="w-full">restore</Button>
            </div>
            <div className="mt-1 text-[7px] text-white/30">⌘/Ctrl+Z / ⇧+⌘/Ctrl+Z</div>
            {repairMessage ? <div className="mt-1 text-[8px] text-white/46">{repairMessage}</div> : null}
            {markdownIO.importReport ? <div className="mt-1 text-[8px] leading-4 text-white/34">{markdownIO.importReport}</div> : null}
          </Section>
          <Section title="Import" defaultOpen={false}>
            <div className="grid grid-cols-2 gap-1.5">
              <Select value={markdownIO.mdImportMode} onChange={(e) => markdownIO.setMdImportMode(e.target.value)}>
                <option value="simple">simple</option><option value="links">links</option><option value="native">native</option>
              </Select>
              <Button onClick={() => markdownIO.fileInputRef.current?.click()} className="w-full">{ui.importMd}</Button>
            </div>
            <div className="mt-1 text-[7px] text-white/30">MD / PDF / DOCX / HTML / SVG</div>
            <input ref={markdownIO.fileInputRef} type="file" accept={FILE_IMPORT_ACCEPT} multiple className="hidden" onChange={(e) => markdownIO.handleImportMarkdownFiles(e, updateState, stateRef, selectedTopicId, selectedNodeId, openInSphere, setViewStr, setRepairMessage)} />
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              <Button onClick={() => downloadCsv(exportNodesCsv(topics), "nodes.csv")} className="w-full">CSV Nodes</Button>
              <Button onClick={() => downloadCsv(exportEdgesCsv(topics), "edges.csv")} className="w-full">CSV Edges</Button>
            </div>
            <div className="mt-1 text-[7px] text-white/30">Export all nodes/edges as CSV</div>
            <div className="mt-2">
              <Button onClick={async () => {
                const JSZip = (await import("jszip")).default;
                const zip = new JSZip();
                const files = generateObsidianVault(stateRef.current);
                for (const f of files) zip.file(f.path, f.content);
                const blob = await zip.generateAsync({ type: "blob" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url; a.download = "thought-workbench-vault.zip"; a.click();
                URL.revokeObjectURL(url);
                showToast(lang === "ja" ? "Obsidian Vault をエクスポートしました" : "Obsidian vault exported", "success");
              }} className="w-full">Obsidian ZIP</Button>
              <div className="mt-1 text-[7px] text-white/30">Obsidian / Logseq 互換 Vault</div>
            </div>
          </Section>
        </aside>

        {/* Right inspector - floating overlay */}
        <aside className={`absolute top-0 bottom-0 z-10 overflow-auto rounded-l-[16px] border-l backdrop-blur-sm p-2 transition-transform duration-200 ${rightOpen ? "translate-x-0 right-0" : "translate-x-full right-0"}`} style={{ width: `${theme.settings.rightPanelWidth}px`, background: "var(--tw-bg-panel)", borderColor: "var(--tw-border)", ...theme.panelZoom }}>
          <div className="text-[8px] uppercase tracking-[0.14em]" style={{ color: "var(--tw-text-muted)" }}>Inspector</div>
          {selectedTopic ? (
            <>
              <TopicPanel topic={selectedTopic} selectedNode={selectedNode} onDuplicateTopic={topicCrud.duplicateSelectedTopic} onDeleteTopic={topicCrud.deleteSelectedTopic} onUpdateTopic={topicCrud.updateSelectedTopic} onToggleMustOne={nodeCrud.toggleMustOne} />
              <MethodSelectorPanel lang={lang} activeMethods={selectedTopic.activeMethods || []} onToggleMethod={(mid) => { const prev = selectedTopic.activeMethods || []; const next = prev.includes(mid) ? prev.filter((m) => m !== mid) : [...prev, mid]; topicCrud.updateSelectedTopic({ activeMethods: next }); }} />
              {selectedNode ? <NodePanel ui={ui} node={selectedNode} lang={lang} activeMethods={selectedTopic.activeMethods} topics={topics} onDuplicateNode={nodeCrud.duplicateSelectedNode} onDeleteNode={nodeCrud.deleteSelectedNode} onUpdateNode={nodeCrud.updateSelectedNode} onSnapToSphere={() => nodeCrud.updateSelectedNode({ position: normalizeNodeToSphere(selectedNode.position) })} onNavigateNode={(tid, nid) => openInSphere(tid, nid)} /> : null}
              <Section title="Search / Filter" defaultOpen={true}>
                <SearchFilterPanel ui={ui} searchQuery={searchQuery} onChangeSearchQuery={setSearchQuery} layerFilter={layerFilter} onChangeLayerFilter={setLayerFilter} groupFilter={groupFilter} onChangeGroupFilter={setGroupFilter} uniqueLayers={uniqueLayers} uniqueGroups={uniqueGroups} onSelectFiltered={() => selectFilteredNodes(filteredNodeIds)} onClearSelected={clearMultiSelection} onBulkSnap={bulkOps.bulkSnapSelectedNodesToSphere} onBulkCopy={bulkOps.bulkDuplicateSelectedNodes} onBulkDelete={bulkOps.bulkDeleteSelectedNodes} multiNodeIdsCount={multiNodeIds.length} bulkGroupValue={bulkOps.bulkGroupValue} onChangeBulkGroupValue={bulkOps.setBulkGroupValue} onApplyBulkGroup={bulkOps.bulkApplyGroupToSelectedNodes} bulkLayerValue={bulkOps.bulkLayerValue} onChangeBulkLayerValue={bulkOps.setBulkLayerValue} onApplyBulkLayer={bulkOps.bulkApplyLayerToSelectedNodes} bulkTypeValue={bulkOps.bulkTypeValue} onChangeBulkTypeValue={bulkOps.setBulkTypeValue} onApplyBulkType={bulkOps.bulkApplyTypeToSelectedNodes} bulkTenseValue={bulkOps.bulkTenseValue} onChangeBulkTenseValue={bulkOps.setBulkTenseValue} onApplyBulkTense={bulkOps.bulkApplyTenseToSelectedNodes} bulkNodeSizeValue={bulkOps.bulkNodeSizeValue} onChangeBulkNodeSizeValue={bulkOps.setBulkNodeSizeValue} onApplyBulkNodeSize={bulkOps.bulkApplyNodeSizeToSelectedNodes} bulkFrameScaleValue={bulkOps.bulkFrameScaleValue} onChangeBulkFrameScaleValue={bulkOps.setBulkFrameScaleValue} onApplyBulkFrameScale={bulkOps.bulkApplyFrameScaleToSelectedNodes} bulkOffsetX={bulkOps.bulkOffsetX} onChangeBulkOffsetX={bulkOps.setBulkOffsetX} bulkOffsetY={bulkOps.bulkOffsetY} onChangeBulkOffsetY={bulkOps.setBulkOffsetY} bulkOffsetZ={bulkOps.bulkOffsetZ} onChangeBulkOffsetZ={bulkOps.setBulkOffsetZ} onBulkMove={bulkOps.bulkOffsetSelectedNodes} bulkConnectMode={bulkOps.bulkConnectMode} onChangeBulkConnectMode={bulkOps.setBulkConnectMode} onBulkConnect={bulkOps.bulkConnectSelectedNodes} bulkMessage={bulkMessage} filteredNodes={filteredTopic?.nodes || []} multiNodeIdSet={multiNodeIdSet} onToggleMultiNode={toggleMultiNode} onFocusNode={focusInSphere} searchResults={searchResults} />
              </Section>
              <Section title={ui.history}>
                <HistoryPanel title={ui.history} frames={selectedTopic.history} applyLabel={ui.applyFrame} onCapture={captureHistoryFrame} onApply={applyHistoryFrame} onDelete={deleteHistoryFrame} />
              </Section>
              <Section title="Node Network">
                <NodeNetworkPanel title="Node Network" nodes={selectedTopic.nodes} edges={selectedTopicEdges} lang={lang} relationLabel={ui.relation} meaningLabel={ui.meaning} newEdgeFrom={edgeEditor.newEdgeFrom} onChangeNewEdgeFrom={edgeEditor.setNewEdgeFrom} newEdgeTo={edgeEditor.newEdgeTo} onChangeNewEdgeTo={edgeEditor.setNewEdgeTo} newEdgeRelation={edgeEditor.newEdgeRelation} onChangeNewEdgeRelation={edgeEditor.setNewEdgeRelation} newEdgeMeaning={edgeEditor.newEdgeMeaning} onChangeNewEdgeMeaning={edgeEditor.setNewEdgeMeaning} newEdgeWeight={edgeEditor.newEdgeWeight} onChangeNewEdgeWeight={edgeEditor.setNewEdgeWeight} newEdgeContradictionType={edgeEditor.newEdgeContradictionType} onChangeNewEdgeContradictionType={edgeEditor.setNewEdgeContradictionType} newEdgeTransformOp={edgeEditor.newEdgeTransformOp} onChangeNewEdgeTransformOp={edgeEditor.setNewEdgeTransformOp} onAddEdge={edgeCrud.addNodeEdge} onToggleEdgeVisible={edgeCrud.toggleEdgeVisible} onDuplicateEdge={edgeCrud.duplicateNodeEdge} onReverseEdge={edgeCrud.reverseNodeEdge} onDeleteEdge={edgeCrud.deleteNodeEdge} onUpdateEdgeWeight={edgeCrud.updateNodeEdgeWeight} onUpdateEdge={edgeCrud.updateEdge} onAllOn={() => edgeCrud.setAllSelectedTopicEdgesVisible(true)} onAllOff={() => edgeCrud.setAllSelectedTopicEdgesVisible(false)} edgeMessage={edgeEditor.edgeMessage} />
              </Section>
              <Section title={ui.topicLinks}>
                <TopicLinksPanel title={ui.topicLinks} topics={topics} selectedTopicId={selectedTopic.id} links={selectedTopicLinks} unresolvedRefs={selectedUnresolvedTopicLinks} resolveLabel={ui.resolve} targetLabel={ui.target} relationLabel={ui.relation} meaningLabel={ui.meaning} newTarget={topicLinkEditor.newTopicLinkTarget} onChangeNewTarget={topicLinkEditor.setNewTopicLinkTarget} newRelation={topicLinkEditor.newTopicLinkRelation} onChangeNewRelation={topicLinkEditor.setNewTopicLinkRelation} newMeaning={topicLinkEditor.newTopicLinkMeaning} onChangeNewMeaning={topicLinkEditor.setNewTopicLinkMeaning} onAddLink={topicLinkCrudOps.addTopicLink} onDeleteLink={topicLinkCrudOps.deleteTopicLink} onResolveUnresolved={topicLinkCrudOps.resolveUnresolvedTopicLink} />
              </Section>
              <Section title={ui.markdownJson}>
                <MarkdownJsonPanel title={ui.markdownJson} ioText={markdownIO.ioText} onChangeIoText={markdownIO.setIoText} onExportJson={() => markdownIO.handleExportJson(stateRef)} onImportJson={() => markdownIO.handleImportJson(resetUndoRedoStacks, (ns, ti, ni) => applyResolvedSelectionState(ns, ti, ni, setSelectedTopicId, setSelectedNodeId), selectedTopicId, selectedNodeId, setViewStr, setRepairMessage)} onExportMarkdown={() => markdownIO.handleExportMarkdown(selectedTopic, stateRef)} onDownloadMarkdown={() => markdownIO.handleDownloadMarkdown(selectedTopic, stateRef)} onExportAllMarkdown={() => markdownIO.handleExportAllMarkdown(stateRef)} onDownloadAllMarkdown={() => markdownIO.handleDownloadAllMarkdown(stateRef)} />
              </Section>
              <Section title={ui.pageRank}>
                <PageRankPanel title={ui.pageRank} rankedNodes={rankedNodes} pageRankMap={pageRankMap} onSelectNode={focusInSphere} />
              </Section>
              <Section title={lang === "ja" ? "クエリ検索" : "Query Search"} defaultOpen={false}>
                <QueryPanel topics={topics} onSelectNode={(tid, nid) => openInSphere(tid, nid)} lang={lang} />
              </Section>
              <Section title={lang === "ja" ? "ブックマーク" : "Bookmarks"} defaultOpen={false}>
                <BookmarkPanel bookmarks={state.bookmarks || []} currentTopicId={selectedTopicId} currentNodeId={selectedNodeId} currentView={view} topics={topics.map((t) => ({ id: t.id, title: t.title }))} onAddBookmark={addBookmark} onDeleteBookmark={deleteBookmark} onRenameBookmark={renameBookmark} onNavigate={navigateBookmark} lang={lang} />
              </Section>
              <Section title={lang === "ja" ? "レイアウト" : "Layout Presets"} defaultOpen={false}>
                <LayoutPresetPanel presets={state.layoutPresets || []} currentSplitMode={splitMode} currentPanes={panes.map((p) => ({ view: p.view }))} onSavePreset={saveLayoutPreset} onDeletePreset={deleteLayoutPreset} onApplyPreset={applyLayoutPreset} lang={lang} />
              </Section>
              <Section title={lang === "ja" ? "スマートフォルダ" : "Smart Folders"} defaultOpen={false}>
                <SmartFolderPanel folders={state.smartFolders || []} topics={topics} onAddFolder={addSmartFolder} onDeleteFolder={deleteSmartFolder} onSelectFolder={() => {}} lang={lang} />
              </Section>
              <Section title={lang === "ja" ? "整合性" : "Integrity"} defaultOpen={false}>
                <IntegrityPanel topics={topics} topicLinks={topicLinks} onSelectNode={(tid, nid) => openInSphere(tid, nid)} lang={lang} />
              </Section>
              <Section title={lang === "ja" ? "自動提案" : "Suggestions"} defaultOpen={false}>
                <SuggestionPanel topics={topics} onNavigateNode={(tid, nid) => openInSphere(tid, nid)} lang={lang} />
              </Section>
              <Section title={lang === "ja" ? "Bundle" : "Bundles"} defaultOpen={false}>
                <BundlePanel bundles={state.bundles || []} topics={topics} selectedTopicId={selectedTopicId} selectedNodeId={selectedNodeId} onCreateBundle={handleCreateBundle} onDeleteBundle={handleDeleteBundle} onUpdateBundle={handleUpdateBundle} onAddCurrentNodeToBundle={handleAddNodeToBundle} onAddCurrentTopicToBundle={handleAddTopicToBundle} onRemoveNodeFromBundle={handleRemoveNodeFromBundle} onNavigateNode={(tid, nid) => openInSphere(tid, nid)} lang={lang} />
              </Section>
              <Section title={lang === "ja" ? "変換キュー" : "Conversion Queue"} defaultOpen={false}>
                <ConversionQueuePanel queue={state.conversionQueue || []} topics={topics} onAddToQueue={addToConversionQueue} onUpdateStatus={updateConversionStatus} onRemoveFromQueue={removeFromConversionQueue} onNavigate={(tid, nid) => openInSphere(tid, nid)} lang={lang} />
              </Section>
              <Section title={lang === "ja" ? "イベントログ" : "Event Log"} defaultOpen={false}>
                <EventLogPanel events={state.eventLog || []} lang={lang} />
              </Section>
            </>
          ) : null}
        </aside>

        {/* Minimap overlay — visible on spatial views */}
        {(view === "sphere" || view === "canvas2d" || view === "workspace" || view === "network") && (
          <Minimap
            topic={sphereTopic}
            selectedNodeId={selectedNodeId}
            onSelectNode={setSelectedNodeId}
          />
        )}

        {/* Toast notifications */}
        <ToastContainer toasts={toasts} />

        {/* Context menu */}
        {ctxMenu && <ContextMenu x={ctxMenu.x} y={ctxMenu.y} items={ctxMenuItems} onClose={closeCtxMenu} />}

        {/* 4D Timeline Scrubber - bottom bar */}
        <TimelineScrubber
          events={state.eventLog || []}
          historyFrames={selectedTopic?.history || []}
          onScrubToEvent={(ev) => {
            if (ev.topicId) {
              const topic = topics.find((t) => t.id === ev.topicId);
              if (topic && ev.targetId) {
                openInSphere(ev.topicId, ev.targetId);
              }
            }
          }}
          onApplyFrame={(fid) => {
            if (!selectedTopic) return;
            const f = selectedTopic.history.find((i) => i.id === fid);
            if (f) doUpdateSelectedTopic((t) => applyHistoryFrameToTopic(t, f));
          }}
          collapsed={scrubberCollapsed}
          onToggleCollapse={() => setScrubberCollapsed((v) => !v)}
        />
    </AppProvider>
  );
}
