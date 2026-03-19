import React from "react";
import type { NodeItem } from "../../types";
import { NODE_TYPES, TENSES } from "../../constants/node-types";
import { UI_TEXT } from "../../constants/ui-text";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { FieldLabel } from "../ui/FieldLabel";

export function SearchFilterPanel({ ui, searchQuery, onChangeSearchQuery, layerFilter, onChangeLayerFilter, groupFilter, onChangeGroupFilter, uniqueLayers, uniqueGroups, onSelectFiltered, onClearSelected, onBulkSnap, onBulkCopy, onBulkDelete, multiNodeIdsCount, bulkGroupValue, onChangeBulkGroupValue, onApplyBulkGroup, bulkLayerValue, onChangeBulkLayerValue, onApplyBulkLayer, bulkTypeValue, onChangeBulkTypeValue, onApplyBulkType, bulkTenseValue, onChangeBulkTenseValue, onApplyBulkTense, bulkNodeSizeValue, onChangeBulkNodeSizeValue, onApplyBulkNodeSize, bulkFrameScaleValue, onChangeBulkFrameScaleValue, onApplyBulkFrameScale, bulkOffsetX, onChangeBulkOffsetX, bulkOffsetY, onChangeBulkOffsetY, bulkOffsetZ, onChangeBulkOffsetZ, onBulkMove, bulkConnectMode, onChangeBulkConnectMode, onBulkConnect, bulkMessage, filteredNodes, multiNodeIdSet, onToggleMultiNode, onFocusNode, searchResults }: { ui: typeof UI_TEXT["ja"]; searchQuery: string; onChangeSearchQuery: (value: string) => void; layerFilter: string; onChangeLayerFilter: (value: string) => void; groupFilter: string; onChangeGroupFilter: (value: string) => void; uniqueLayers: string[]; uniqueGroups: string[]; onSelectFiltered: () => void; onClearSelected: () => void; onBulkSnap: () => void; onBulkCopy: () => void; onBulkDelete: () => void; multiNodeIdsCount: number; bulkGroupValue: string; onChangeBulkGroupValue: (value: string) => void; onApplyBulkGroup: () => void; bulkLayerValue: string; onChangeBulkLayerValue: (value: string) => void; onApplyBulkLayer: () => void; bulkTypeValue: string; onChangeBulkTypeValue: (value: string) => void; onApplyBulkType: () => void; bulkTenseValue: string; onChangeBulkTenseValue: (value: string) => void; onApplyBulkTense: () => void; bulkNodeSizeValue: string; onChangeBulkNodeSizeValue: (value: string) => void; onApplyBulkNodeSize: () => void; bulkFrameScaleValue: string; onChangeBulkFrameScaleValue: (value: string) => void; onApplyBulkFrameScale: () => void; bulkOffsetX: string; onChangeBulkOffsetX: (value: string) => void; bulkOffsetY: string; onChangeBulkOffsetY: (value: string) => void; bulkOffsetZ: string; onChangeBulkOffsetZ: (value: string) => void; onBulkMove: () => void; bulkConnectMode: "chain" | "pairwise"; onChangeBulkConnectMode: (value: "chain" | "pairwise") => void; onBulkConnect: () => void; bulkMessage: string; filteredNodes: NodeItem[]; multiNodeIdSet: Set<string>; onToggleMultiNode: (nodeId: string) => void; onFocusNode: (nodeId: string) => void; searchResults: NodeItem[] }) {
  return (
    <div className="mt-1.5 rounded-lg border border-white/10 bg-white/[0.03] p-1.5">
      <div className="text-[9px] text-white/92">{ui.searchFilter}</div>
      <div className="mt-1.5"><FieldLabel>{ui.search}</FieldLabel><Input value={searchQuery} onChange={(e) => onChangeSearchQuery(e.target.value)} placeholder="node label / note" /></div>
      <div className="mt-1.5 grid grid-cols-2 gap-1.5">
        <div><FieldLabel>{ui.layer}</FieldLabel><Select value={layerFilter} onChange={(e) => onChangeLayerFilter(e.target.value)}><option value="">all</option>{uniqueLayers.map((value) => <option key={value} value={value}>{value}</option>)}</Select></div>
        <div><FieldLabel>{ui.group}</FieldLabel><Select value={groupFilter} onChange={(e) => onChangeGroupFilter(e.target.value)}><option value="">all</option>{uniqueGroups.map((value) => <option key={value} value={value}>{value}</option>)}</Select></div>
      </div>
      <div className="mt-1.5 grid grid-cols-2 gap-1.5">
        <Button onClick={onSelectFiltered} className="w-full">select filtered</Button>
        <Button onClick={onClearSelected} className="w-full">clear selected</Button>
      </div>
      <div className="mt-1.5 grid grid-cols-2 gap-1.5">
        <Button onClick={onBulkSnap} className="w-full">bulk snap</Button>
        <Button onClick={onBulkCopy} className="w-full">bulk copy</Button>
      </div>
      <div className="mt-1.5 grid grid-cols-2 gap-1.5">
        <Button danger onClick={onBulkDelete} className="w-full">bulk delete</Button>
        <div className="rounded-md border border-white/10 bg-black/30 px-2 py-1 text-[8px] text-white/42 flex items-center">selected: {multiNodeIdsCount}</div>
      </div>
      <div className="mt-1.5 grid grid-cols-[1fr_auto] gap-1.5"><Input value={bulkGroupValue} onChange={(e) => onChangeBulkGroupValue(e.target.value)} placeholder="bulk group" /><Button onClick={onApplyBulkGroup}>apply</Button></div>
      <div className="mt-1.5 grid grid-cols-[1fr_auto] gap-1.5"><Input value={bulkLayerValue} onChange={(e) => onChangeBulkLayerValue(e.target.value)} placeholder="bulk layer" /><Button onClick={onApplyBulkLayer}>apply</Button></div>
      <div className="mt-1.5 grid grid-cols-[1fr_auto] gap-1.5"><Select value={bulkTypeValue} onChange={(e) => onChangeBulkTypeValue(e.target.value)}>{NODE_TYPES.map((value) => <option key={value} value={value}>{value}</option>)}</Select><Button onClick={onApplyBulkType}>type</Button></div>
      <div className="mt-1.5 grid grid-cols-[1fr_auto] gap-1.5"><Select value={bulkTenseValue} onChange={(e) => onChangeBulkTenseValue(e.target.value)}>{TENSES.map((value) => <option key={value} value={value}>{value}</option>)}</Select><Button onClick={onApplyBulkTense}>tense</Button></div>
      <div className="mt-1.5 grid grid-cols-[1fr_auto] gap-1.5"><Input value={bulkNodeSizeValue} onChange={(e) => onChangeBulkNodeSizeValue(e.target.value)} placeholder="bulk size" type="number" min="0.05" max="2.4" step="0.01" /><Button onClick={onApplyBulkNodeSize}>size</Button></div>
      <div className="mt-1.5 grid grid-cols-[1fr_auto] gap-1.5"><Input value={bulkFrameScaleValue} onChange={(e) => onChangeBulkFrameScaleValue(e.target.value)} placeholder="bulk frame" type="number" min="0.3" max="2.6" step="0.01" /><Button onClick={onApplyBulkFrameScale}>frame</Button></div>
      <div className="mt-1.5 grid grid-cols-3 gap-1.5"><Input value={bulkOffsetX} onChange={(e) => onChangeBulkOffsetX(e.target.value)} placeholder="dx" type="number" step="0.1" /><Input value={bulkOffsetY} onChange={(e) => onChangeBulkOffsetY(e.target.value)} placeholder="dy" type="number" step="0.1" /><Input value={bulkOffsetZ} onChange={(e) => onChangeBulkOffsetZ(e.target.value)} placeholder="dz" type="number" step="0.1" /></div>
      <div className="mt-1.5"><Button onClick={onBulkMove} className="w-full">bulk move</Button></div>
      <div className="mt-1.5 grid grid-cols-[1fr_auto] gap-1.5"><Select value={bulkConnectMode} onChange={(e) => onChangeBulkConnectMode(e.target.value as "chain" | "pairwise")}><option value="chain">chain connect</option><option value="pairwise">pairwise connect</option></Select><Button onClick={onBulkConnect}>connect</Button></div>
      {bulkMessage ? <div className="mt-1 text-[8px] text-white/34">{bulkMessage}</div> : null}
      <div className="mt-1.5 max-h-44 space-y-1 overflow-auto">{filteredNodes.slice(0, 32).map((node) => <div key={node.id} className="flex items-center gap-1 rounded-md border border-white/10 bg-black/40 px-2 py-1 text-[9px] text-white/72"><button onClick={() => onToggleMultiNode(node.id)} className={`h-3.5 w-3.5 rounded-sm border ${multiNodeIdSet.has(node.id) ? "border-white bg-white" : "border-white/25 bg-transparent"}`} aria-label="toggle selection" /><button className="flex min-w-0 flex-1 items-center justify-between" onClick={() => onFocusNode(node.id)}><span className="truncate">{node.label}</span><span className="text-white/34">jump</span></button></div>)}</div>
      {searchResults.length && searchQuery.trim() ? <div className="mt-1.5 space-y-1">{searchResults.map((node) => <button key={`search-${node.id}`} className="flex w-full items-center justify-between rounded-md border border-white/10 bg-black/30 px-2 py-1 text-[8px] text-white/54" onClick={() => onFocusNode(node.id)}><span className="truncate">{node.label}</span><span>search</span></button>)}</div> : null}
    </div>
  );
}
