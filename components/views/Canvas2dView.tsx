import React, { useRef, useEffect, useState, useCallback } from "react";
import type { TopicItem } from "../../types";

type DragState = { nodeId: string; startX: number; startY: number; origX: number; origY: number } | null;

const TYPE_COLORS: Record<string, string> = {
  concept: "#6fa8dc",
  fact: "#93c47d",
  question: "#e06666",
  hypothesis: "#f6b26b",
  argument: "#8e7cc3",
  evidence: "#76a5af",
};

export function Canvas2dView({
  topic,
  selectedNodeId,
  onSelectNode,
  onMoveNode,
}: {
  topic: TopicItem | null;
  selectedNodeId: string | null;
  onSelectNode: (id: string) => void;
  onMoveNode?: (nodeId: string, x: number, y: number) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dims, setDims] = useState({ w: 800, h: 600 });
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const dragRef = useRef<DragState>(null);
  const panDragRef = useRef<{ startX: number; startY: number; origPanX: number; origPanY: number } | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new ResizeObserver((entries) => {
      const r = entries[0]?.contentRect;
      if (r) setDims({ w: r.width, h: r.height });
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Project 3D position to 2D canvas
  const project = useCallback(
    (pos: [number, number, number]) => {
      const cx = dims.w / 2 + pan.x;
      const cy = dims.h / 2 + pan.y;
      return {
        x: cx + pos[0] * 80 * zoom,
        y: cy + pos[1] * 80 * zoom,
      };
    },
    [dims, pan, zoom]
  );

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !topic) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = dims.w * dpr;
    canvas.height = dims.h * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, dims.w, dims.h);

    // Grid
    const gridSize = 40 * zoom;
    const offsetX = (pan.x % gridSize + gridSize) % gridSize;
    const offsetY = (pan.y % gridSize + gridSize) % gridSize;
    ctx.strokeStyle = "rgba(255,255,255,0.04)";
    ctx.lineWidth = 0.5;
    for (let x = offsetX; x < dims.w; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, dims.h);
      ctx.stroke();
    }
    for (let y = offsetY; y < dims.h; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(dims.w, y);
      ctx.stroke();
    }

    // Edges
    topic.edges.forEach((edge) => {
      const fromNode = topic.nodes.find((n) => n.id === edge.from);
      const toNode = topic.nodes.find((n) => n.id === edge.to);
      if (!fromNode || !toNode) return;
      const a = project(fromNode.position);
      const b = project(toNode.position);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = "rgba(255,255,255,0.12)";
      ctx.lineWidth = 1;
      ctx.stroke();

      if (edge.relation) {
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        ctx.font = "7px sans-serif";
        ctx.fillStyle = "rgba(255,255,255,0.15)";
        ctx.textAlign = "center";
        ctx.fillText(edge.relation, mx, my - 3);
      }
    });

    // Nodes
    topic.nodes.forEach((node) => {
      const p = project(node.position);
      const r = Math.max(4, node.size * 3 * zoom);
      const isSelected = node.id === selectedNodeId;
      const color = TYPE_COLORS[node.type] || "#aaa";

      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fillStyle = isSelected ? color + "aa" : color + "44";
      ctx.fill();

      if (isSelected) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      ctx.font = `${Math.max(8, 10 * zoom)}px sans-serif`;
      ctx.fillStyle = isSelected ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.5)";
      ctx.textAlign = "center";
      ctx.fillText(node.label, p.x, p.y + r + 10 * zoom);
    });
  }, [topic, dims, pan, zoom, selectedNodeId, project]);

  useEffect(() => {
    draw();
  }, [draw]);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (!topic) return;
      const rect = canvasRef.current!.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      // Check if clicking on a node
      for (const node of topic.nodes) {
        const p = project(node.position);
        const r = Math.max(4, node.size * 3 * zoom) + 4;
        if ((mx - p.x) ** 2 + (my - p.y) ** 2 < r * r) {
          onSelectNode(node.id);
          dragRef.current = { nodeId: node.id, startX: mx, startY: my, origX: p.x, origY: p.y };
          return;
        }
      }

      // Pan
      panDragRef.current = { startX: e.clientX, startY: e.clientY, origPanX: pan.x, origPanY: pan.y };
    },
    [topic, project, zoom, pan, onSelectNode]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (panDragRef.current) {
        const dx = e.clientX - panDragRef.current.startX;
        const dy = e.clientY - panDragRef.current.startY;
        setPan({ x: panDragRef.current.origPanX + dx, y: panDragRef.current.origPanY + dy });
      }
    },
    []
  );

  const handleMouseUp = useCallback(() => {
    dragRef.current = null;
    panDragRef.current = null;
  }, []);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    setZoom((z) => Math.max(0.2, Math.min(4, z - e.deltaY * 0.001)));
  }, []);

  if (!topic) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-[#020202]">
        <div className="text-[10px] text-white/30">Select a sphere to view its 2D canvas</div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="absolute inset-0 bg-[#020202]">
      <div className="absolute left-4 top-3 z-10 flex items-center gap-3">
        <div className="text-[10px] uppercase tracking-wider text-white/30">Canvas 2D</div>
        <div className="text-[8px] text-white/20">{topic.title} — {topic.nodes.length} nodes</div>
        <div className="text-[8px] text-white/20">zoom: {zoom.toFixed(1)}x</div>
      </div>
      <canvas
        ref={canvasRef}
        style={{ width: dims.w, height: dims.h }}
        className="cursor-grab active:cursor-grabbing"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
      />
    </div>
  );
}
