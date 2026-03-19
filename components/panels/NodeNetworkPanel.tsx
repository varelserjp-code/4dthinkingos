import React from "react";
import type { NodeItem, EdgeItem } from "../../types";
import { CONTRADICTION_TYPES, TRANSFORM_OPS } from "../../types";
import { RELATIONS } from "../../constants/relations";
import { CONTRADICTION_TYPE_LABELS, TRANSFORM_OP_LABELS } from "../../constants/theory-fields";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { FieldLabel } from "../ui/FieldLabel";

export function NodeNetworkPanel({ title, nodes, edges, lang, relationLabel, meaningLabel, newEdgeFrom, onChangeNewEdgeFrom, newEdgeTo, onChangeNewEdgeTo, newEdgeRelation, onChangeNewEdgeRelation, newEdgeMeaning, onChangeNewEdgeMeaning, newEdgeWeight, onChangeNewEdgeWeight, newEdgeContradictionType, onChangeNewEdgeContradictionType, newEdgeTransformOp, onChangeNewEdgeTransformOp, onAddEdge, onToggleEdgeVisible, onDuplicateEdge, onReverseEdge, onDeleteEdge, onUpdateEdgeWeight, onUpdateEdge, onAllOn, onAllOff, edgeMessage }: { title: string; nodes: NodeItem[]; edges: EdgeItem[]; lang?: "ja" | "en"; relationLabel: string; meaningLabel: string; newEdgeFrom: string; onChangeNewEdgeFrom: (value: string) => void; newEdgeTo: string; onChangeNewEdgeTo: (value: string) => void; newEdgeRelation: string; onChangeNewEdgeRelation: (value: string) => void; newEdgeMeaning: string; onChangeNewEdgeMeaning: (value: string) => void; newEdgeWeight: string; onChangeNewEdgeWeight: (value: string) => void; newEdgeContradictionType?: string; onChangeNewEdgeContradictionType?: (value: string) => void; newEdgeTransformOp?: string; onChangeNewEdgeTransformOp?: (value: string) => void; onAddEdge: () => void; onToggleEdgeVisible: (edgeId: string) => void; onDuplicateEdge: (edgeId: string) => void; onReverseEdge: (edgeId: string) => void; onDeleteEdge: (edgeId: string) => void; onUpdateEdgeWeight: (edgeId: string, weight: number) => void; onUpdateEdge?: (edgeId: string, patch: Partial<EdgeItem>) => void; onAllOn: () => void; onAllOff: () => void; edgeMessage: string }) {
  const l = lang || "ja";

  return (
    <div className="mt-1.5 rounded-lg border border-white/10 bg-white/[0.03] p-1.5">
      <div className="flex items-center justify-between gap-2"><div className="text-[9px] text-white/92">{title}</div><div className="flex gap-1"><Button onClick={onAllOn}>all on</Button><Button onClick={onAllOff}>all off</Button></div></div>
      <div className="mt-1.5 grid grid-cols-2 gap-1.5">
        <div><FieldLabel>From</FieldLabel><Select value={newEdgeFrom} onChange={(e) => onChangeNewEdgeFrom(e.target.value)}><option value="">select</option>{nodes.map((node) => <option key={node.id} value={node.id}>{node.label}</option>)}</Select></div>
        <div><FieldLabel>To</FieldLabel><Select value={newEdgeTo} onChange={(e) => onChangeNewEdgeTo(e.target.value)}><option value="">select</option>{nodes.map((node) => <option key={node.id} value={node.id}>{node.label}</option>)}</Select></div>
      </div>
      <div className="mt-1.5 grid grid-cols-2 gap-1.5">
        <div><FieldLabel>{relationLabel}</FieldLabel><Select value={newEdgeRelation} onChange={(e) => onChangeNewEdgeRelation(e.target.value)}>{RELATIONS.map((value) => <option key={value} value={value}>{value}</option>)}</Select></div>
        <div><FieldLabel>{meaningLabel}</FieldLabel><Input value={newEdgeMeaning} onChange={(e) => onChangeNewEdgeMeaning(e.target.value)} /></div>
      </div>
      {/* Contradiction Type & Transform Op for new edge */}
      <div className="mt-1.5 grid grid-cols-2 gap-1.5">
        <div>
          <FieldLabel>{l === "ja" ? "対立タイプ" : "Contradiction"}</FieldLabel>
          <Select value={newEdgeContradictionType || ""} onChange={(e) => onChangeNewEdgeContradictionType?.(e.target.value)}>
            <option value="">-</option>
            {CONTRADICTION_TYPES.map((ct) => <option key={ct} value={ct}>{CONTRADICTION_TYPE_LABELS[ct][l]}</option>)}
          </Select>
        </div>
        <div>
          <FieldLabel>{l === "ja" ? "変換演算" : "Transform"}</FieldLabel>
          <Select value={newEdgeTransformOp || ""} onChange={(e) => onChangeNewEdgeTransformOp?.(e.target.value)}>
            <option value="">-</option>
            {TRANSFORM_OPS.map((op) => <option key={op} value={op}>{TRANSFORM_OP_LABELS[op][l]}</option>)}
          </Select>
        </div>
      </div>
      <div className="mt-1.5 grid grid-cols-[1fr_58px] gap-1.5">
        <div><FieldLabel>Weight</FieldLabel><Input type="range" min="0.2" max="6" step="0.1" value={newEdgeWeight} onChange={(e) => onChangeNewEdgeWeight(e.target.value)} /></div>
        <div><FieldLabel>Value</FieldLabel><Input type="number" min="0.2" max="6" step="0.1" value={newEdgeWeight} onChange={(e) => onChangeNewEdgeWeight(e.target.value)} /></div>
      </div>
      <div className="mt-1.5"><Button onClick={onAddEdge} className="w-full">+ edge</Button></div>
      <div className="mt-1.5 space-y-1">
        {edges.map((edge) => {
          const fromNode = nodes.find((node) => node.id === edge.from);
          const toNode = nodes.find((node) => node.id === edge.to);
          return (
            <div key={edge.id} className="rounded-md border border-white/10 bg-black/40 px-2 py-1.5">
              <div className="flex items-center justify-between gap-1.5 text-[9px] text-white/74">
                <span>{fromNode?.label || "?"} → {toNode?.label || "?"}</span>
                <span className="text-white/32">{edge.relation}</span>
              </div>
              <div className="mt-0.5 text-[8px] leading-4 text-white/54">{edge.meaning}</div>
              {/* Contradiction / Transform badges */}
              {(edge.contradictionType || edge.transformOp) && (
                <div className="mt-0.5 flex gap-1 flex-wrap">
                  {edge.contradictionType && (
                    <span className="rounded-full border border-red-500/20 bg-red-500/10 px-1.5 py-0.5 text-[7px] text-red-300/70">
                      {CONTRADICTION_TYPE_LABELS[edge.contradictionType][l]}
                    </span>
                  )}
                  {edge.transformOp && (
                    <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-1.5 py-0.5 text-[7px] text-blue-300/70">
                      {TRANSFORM_OP_LABELS[edge.transformOp][l]}
                    </span>
                  )}
                </div>
              )}
              {/* Edit contradiction/transform inline */}
              {onUpdateEdge && (
                <div className="mt-1 grid grid-cols-2 gap-1">
                  <Select value={edge.contradictionType || ""} onChange={(e) => onUpdateEdge(edge.id, { contradictionType: (e.target.value || undefined) as EdgeItem["contradictionType"] })}>
                    <option value="">-</option>
                    {CONTRADICTION_TYPES.map((ct) => <option key={ct} value={ct}>{CONTRADICTION_TYPE_LABELS[ct][l]}</option>)}
                  </Select>
                  <Select value={edge.transformOp || ""} onChange={(e) => onUpdateEdge(edge.id, { transformOp: (e.target.value || undefined) as EdgeItem["transformOp"] })}>
                    <option value="">-</option>
                    {TRANSFORM_OPS.map((op) => <option key={op} value={op}>{TRANSFORM_OP_LABELS[op][l]}</option>)}
                  </Select>
                </div>
              )}
              <div className="mt-1 grid grid-cols-[1fr_54px] gap-1.5">
                <div><FieldLabel>Weight</FieldLabel><Input type="range" min="0.2" max="6" step="0.1" value={edge.weight} onChange={(e) => onUpdateEdgeWeight(edge.id, Number(e.target.value))} /></div>
                <div><FieldLabel>Value</FieldLabel><Input type="number" min="0.2" max="6" step="0.1" value={edge.weight} onChange={(e) => onUpdateEdgeWeight(edge.id, Number(e.target.value))} /></div>
              </div>
              <div className="mt-1 grid grid-cols-2 gap-1.5">
                <Button active={edge.visible !== false} onClick={() => onToggleEdgeVisible(edge.id)} className="w-full">{edge.visible === false ? "off" : "on"}</Button>
                <Button onClick={() => onDuplicateEdge(edge.id)} className="w-full">copy</Button>
              </div>
              <div className="mt-1 grid grid-cols-2 gap-1.5">
                <Button onClick={() => onReverseEdge(edge.id)} className="w-full">reverse</Button>
                <Button danger onClick={() => onDeleteEdge(edge.id)} className="w-full">delete</Button>
              </div>
            </div>
          );
        })}
        {edgeMessage ? <div className="text-[8px] text-white/42">{edgeMessage}</div> : null}
      </div>
    </div>
  );
}
