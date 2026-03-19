import React, { useState } from "react";
import type { TopicItem, NodeItem, CanvasRegion } from "../../types";
import { newId } from "../../utils/id";
import { PARA_BUCKETS } from "../../constants/presets";
import { normalizeSourceFilename } from "../../utils/slug";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { TextArea } from "../ui/TextArea";
import { Select } from "../ui/Select";
import { FieldLabel } from "../ui/FieldLabel";
import { Section } from "../ui/Section";

export function TopicPanel({ topic, selectedNode, onDuplicateTopic, onDeleteTopic, onUpdateTopic, onToggleMustOne }: { topic: TopicItem; selectedNode: NodeItem | null; onDuplicateTopic: () => void; onDeleteTopic: () => void; onUpdateTopic: (patch: Partial<TopicItem>) => void; onToggleMustOne: () => void }) {
  return (
    <div className="mt-1.5 rounded-lg border border-white/10 bg-white/[0.03] p-1.5">
      <div className="flex items-center justify-between gap-2"><div className="text-[9px] text-white/92">Topic</div><div className="flex gap-1"><Button onClick={onDuplicateTopic}>copy</Button><Button danger onClick={onDeleteTopic}>delete</Button></div></div>
      <div className="mt-1.5"><FieldLabel>Title</FieldLabel><Input value={topic.title} onChange={(e) => onUpdateTopic({ title: e.target.value, sourceFile: normalizeSourceFilename(e.target.value) })} /></div>
      <div className="mt-1.5"><FieldLabel>Folder</FieldLabel><Input value={topic.folder} onChange={(e) => onUpdateTopic({ folder: e.target.value })} /></div>
      <div className="mt-1.5"><FieldLabel>Description</FieldLabel><TextArea rows={2} value={topic.description} onChange={(e) => onUpdateTopic({ description: e.target.value })} /></div>
      <div className="mt-1.5"><FieldLabel>PARA</FieldLabel><Select value={topic.paraCategory} onChange={(e) => onUpdateTopic({ paraCategory: e.target.value, folder: e.target.value })}>{PARA_BUCKETS.map((value) => <option key={value} value={value}>{value}</option>)}</Select></div>
      <div className="mt-1.5"><FieldLabel>Source File</FieldLabel><div className="rounded-md border border-white/10 bg-black/40 px-2 py-1 text-[9px] text-white/66">{topic.sourceFile}</div></div>
      <div className="mt-1.5"><FieldLabel>Must One</FieldLabel><div className="grid grid-cols-[1fr_auto] gap-1.5"><div className="rounded-md border border-white/10 bg-black/40 px-2 py-1 text-[9px] text-white/66">{topic.nodes.find((node) => node.id === topic.mustOneNodeId)?.label || "-"}</div><Button onClick={onToggleMustOne}>{topic.mustOneNodeId === selectedNode?.id ? "clear" : "set"}</Button></div></div>
      <Section title="Sphere Settings" className="mt-1.5">
        <div className="grid grid-cols-2 gap-1.5">
          <div><FieldLabel>Sphere Size</FieldLabel><Input type="range" min="72" max="180" step="1" value={topic.workspace.size} onChange={(e) => onUpdateTopic({ workspace: { ...topic.workspace, size: Number(e.target.value) } })} /></div>
          <div><FieldLabel>Sphere Opacity</FieldLabel><Input type="range" min="0.04" max="0.5" step="0.01" value={topic.style.sphereOpacity} onChange={(e) => onUpdateTopic({ style: { ...topic.style, sphereOpacity: Number(e.target.value) } })} /></div>
          <div><FieldLabel>Edge Opacity</FieldLabel><Input type="range" min="0.08" max="1" step="0.01" value={topic.style.edgeOpacity} onChange={(e) => onUpdateTopic({ style: { ...topic.style, edgeOpacity: Number(e.target.value) } })} /></div>
          <div><FieldLabel>Grid Opacity</FieldLabel><Input type="range" min="0" max="0.5" step="0.01" value={topic.style.gridOpacity} onChange={(e) => onUpdateTopic({ style: { ...topic.style, gridOpacity: Number(e.target.value) } })} /></div>
          <div><FieldLabel>Node Scale</FieldLabel><Input type="range" min="0.35" max="2.2" step="0.01" value={topic.style.nodeScale} onChange={(e) => onUpdateTopic({ style: { ...topic.style, nodeScale: Number(e.target.value) } })} /></div>
          <div><FieldLabel>Label Scale</FieldLabel><Input type="range" min="0.45" max="1.8" step="0.01" value={topic.style.labelScale} onChange={(e) => onUpdateTopic({ style: { ...topic.style, labelScale: Number(e.target.value) } })} /></div>
          <div><FieldLabel>Perspective</FieldLabel><Input type="range" min="0.02" max="0.24" step="0.01" value={topic.style.perspective} onChange={(e) => onUpdateTopic({ style: { ...topic.style, perspective: Number(e.target.value) } })} /></div>
          <div><FieldLabel>Labels</FieldLabel><Button active={topic.style.showLabels} onClick={() => onUpdateTopic({ style: { ...topic.style, showLabels: !topic.style.showLabels } })} className="w-full">{topic.style.showLabels ? "on" : "off"}</Button></div>
          <div><FieldLabel>Center X</FieldLabel><Input type="range" min="-260" max="260" step="1" value={topic.style.centerOffsetX || 0} onChange={(e) => onUpdateTopic({ style: { ...topic.style, centerOffsetX: Number(e.target.value) } })} /></div>
          <div><FieldLabel>Center Y</FieldLabel><Input type="range" min="-260" max="260" step="1" value={topic.style.centerOffsetY || 0} onChange={(e) => onUpdateTopic({ style: { ...topic.style, centerOffsetY: Number(e.target.value) } })} /></div>
          <div><FieldLabel>X</FieldLabel><Input type="number" step="1" value={topic.style.centerOffsetX || 0} onChange={(e) => onUpdateTopic({ style: { ...topic.style, centerOffsetX: Number(e.target.value) } })} /></div>
          <div><FieldLabel>Y</FieldLabel><Input type="number" step="1" value={topic.style.centerOffsetY || 0} onChange={(e) => onUpdateTopic({ style: { ...topic.style, centerOffsetY: Number(e.target.value) } })} /></div>
        </div>
      </Section>
      <CanvasRegionsEditor regions={topic.canvasRegions || []} onUpdate={(regions) => onUpdateTopic({ canvasRegions: regions.length > 0 ? regions : undefined })} />
    </div>
  );
}

const REGION_COLORS = ["rgba(59,130,246,0.5)", "rgba(234,179,8,0.5)", "rgba(168,85,247,0.5)", "rgba(34,197,94,0.5)", "rgba(239,68,68,0.5)", "rgba(6,182,212,0.5)"];

function CanvasRegionsEditor({ regions, onUpdate }: { regions: CanvasRegion[]; onUpdate: (regions: CanvasRegion[]) => void }) {
  const [newLabel, setNewLabel] = useState("");

  const addRegion = () => {
    if (!newLabel.trim()) return;
    const region: CanvasRegion = {
      id: newId("region"),
      label: newLabel.trim(),
      bounds: { x: 5, y: 5, w: 20, h: 15 },
      color: REGION_COLORS[regions.length % REGION_COLORS.length],
    };
    onUpdate([...regions, region]);
    setNewLabel("");
  };

  const removeRegion = (id: string) => onUpdate(regions.filter((r) => r.id !== id));

  const updateRegion = (id: string, patch: Partial<CanvasRegion>) => {
    onUpdate(regions.map((r) => r.id === id ? { ...r, ...patch } : r));
  };

  return (
    <Section title="Canvas Regions" className="mt-1.5">
      <div className="flex gap-1 mb-1.5">
        <Input value={newLabel} placeholder="Region name" onChange={(e) => setNewLabel(e.target.value)} onKeyDown={(e: React.KeyboardEvent) => e.key === "Enter" && addRegion()} />
        <Button onClick={addRegion}>+</Button>
      </div>
      {regions.map((r) => (
        <div key={r.id} className="mb-1 rounded border border-white/8 bg-black/20 p-1">
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-sm" style={{ background: r.color }} />
            <Input value={r.label} onChange={(e) => updateRegion(r.id, { label: e.target.value })} />
            <button onClick={() => removeRegion(r.id)} className="text-[8px] text-red-400/60 hover:text-red-400">×</button>
          </div>
          <div className="mt-0.5 grid grid-cols-4 gap-0.5">
            <div><FieldLabel>X</FieldLabel><Input type="number" step="1" value={r.bounds.x} onChange={(e) => updateRegion(r.id, { bounds: { ...r.bounds, x: Number(e.target.value) } })} /></div>
            <div><FieldLabel>Y</FieldLabel><Input type="number" step="1" value={r.bounds.y} onChange={(e) => updateRegion(r.id, { bounds: { ...r.bounds, y: Number(e.target.value) } })} /></div>
            <div><FieldLabel>W</FieldLabel><Input type="number" step="1" value={r.bounds.w} onChange={(e) => updateRegion(r.id, { bounds: { ...r.bounds, w: Number(e.target.value) } })} /></div>
            <div><FieldLabel>H</FieldLabel><Input type="number" step="1" value={r.bounds.h} onChange={(e) => updateRegion(r.id, { bounds: { ...r.bounds, h: Number(e.target.value) } })} /></div>
          </div>
        </div>
      ))}
    </Section>
  );
}
