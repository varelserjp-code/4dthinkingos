import React, { useState } from "react";
import type { NodeItem, NodeTask, ConfidenceLogEntry } from "../../types";
import { HYPOTHESIS_STAGES, KNOWLEDGE_PHASES, MEMBERSHIP_STATUSES, INTAKE_STATUSES, WORK_STATUSES, EVIDENCE_BASES, VERSION_STATES, MATERIAL_STATUSES } from "../../types";
import { NODE_TYPES, TENSES } from "../../constants/node-types";
import { HYPOTHESIS_STAGE_LABELS, KNOWLEDGE_PHASE_LABELS, MEMBERSHIP_STATUS_LABELS } from "../../constants/theory-fields";
import { UI_TEXT } from "../../constants/ui-text";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { TextArea } from "../ui/TextArea";
import { Select } from "../ui/Select";
import { FieldLabel } from "../ui/FieldLabel";
import { Section } from "../ui/Section";
import { ExtensionsEditor } from "./ExtensionsEditor";
import { WikilinkText } from "../ui/WikilinkText";
import { UrlPanel } from "./UrlPanel";
import { getNamingTemplate } from "../../constants/naming-templates";

const TASK_STATUSES: NodeTask["status"][] = ["todo", "doing", "done", "archived"];

export function NodePanel({ ui, node, lang, activeMethods, topics, onDuplicateNode, onDeleteNode, onUpdateNode, onSnapToSphere, onNavigateNode }: { ui: typeof UI_TEXT["ja"]; node: NodeItem; lang?: "ja" | "en"; activeMethods?: string[]; topics?: import("../../types").TopicItem[]; onDuplicateNode: () => void; onDeleteNode: () => void; onUpdateNode: (patch: Partial<NodeItem>) => void; onSnapToSphere: () => void; onNavigateNode?: (topicId: string, nodeId: string) => void }) {
  const l = lang || "ja";
  const hasTask = !!node.task;
  const tagsStr = (node.tags || []).join(", ");
  const [logReason, setLogReason] = useState("");

  const addConfidenceLog = () => {
    const entry: ConfidenceLogEntry = {
      date: new Date().toISOString(),
      value: node.confidence ?? 0.5,
      reason: logReason || "update",
    };
    const prev = node.confidenceLog || [];
    onUpdateNode({ confidenceLog: [entry, ...prev] });
    setLogReason("");
  };

  return (
    <div className="mt-1.5 rounded-lg border p-1.5" style={{ borderColor: "var(--tw-border)", background: "var(--tw-bg-card)" }}>
      <div className="flex items-center justify-between gap-2"><div className="text-[9px]" style={{ color: "var(--tw-text)" }}>{ui.node}</div><div className="flex gap-1"><Button onClick={onDuplicateNode}>copy</Button><Button danger onClick={onDeleteNode}>delete</Button></div></div>
      <div className="mt-1.5"><FieldLabel>Label</FieldLabel><Input value={node.label} onChange={(e) => onUpdateNode({ label: e.target.value })} /></div>
      {(() => { const tpl = getNamingTemplate(node.type); return tpl ? (
        <div className="mt-0.5 rounded border border-white/5 bg-white/[0.02] px-1.5 py-1 text-[7px] text-white/35">
          <div>{tpl[l]}</div>
          <div className="mt-0.5 text-white/20">{tpl.examples.slice(0, 2).join(" / ")}</div>
        </div>
      ) : null; })()}
      <div className="mt-1.5 grid grid-cols-2 gap-1.5"><div><FieldLabel>Type</FieldLabel><Select value={node.type} onChange={(e) => onUpdateNode({ type: e.target.value })}>{NODE_TYPES.map((value) => <option key={value} value={value}>{value}</option>)}</Select></div><div><FieldLabel>Tense</FieldLabel><Select value={node.tense} onChange={(e) => onUpdateNode({ tense: e.target.value })}>{TENSES.map((value) => <option key={value} value={value}>{value}</option>)}</Select></div></div>
      <div className="mt-1.5 grid grid-cols-2 gap-1.5"><div><FieldLabel>{ui.layer}</FieldLabel><Input value={node.layer} onChange={(e) => onUpdateNode({ layer: e.target.value })} /></div><div><FieldLabel>{ui.group}</FieldLabel><Input value={node.group} onChange={(e) => onUpdateNode({ group: e.target.value })} /></div></div>
      {/* ── Work Status / Intake / Evidence / Version ── */}
      <div className="mt-1.5 grid grid-cols-2 gap-1.5">
        <div><FieldLabel>{l === "ja" ? "作業状態" : "WORK STATUS"}</FieldLabel><Select value={node.workStatus || ""} onChange={(e) => onUpdateNode({ workStatus: (e.target.value || undefined) as NodeItem["workStatus"] })}><option value="">-</option>{WORK_STATUSES.map((s) => <option key={s} value={s}>{{ unprocessed: "未処理", organizing: "整理中", review: "要レビュー", hold: "保留", done: "完了", published: "公開済", frozen: "凍結" }[s]}</option>)}</Select></div>
        <div><FieldLabel>{l === "ja" ? "流入状態" : "INTAKE"}</FieldLabel><Select value={node.intakeStatus || ""} onChange={(e) => onUpdateNode({ intakeStatus: (e.target.value || undefined) as NodeItem["intakeStatus"] })}><option value="">-</option>{INTAKE_STATUSES.map((s) => <option key={s} value={s}>{{ inbox: "インボックス", staging: "ステージング", archive: "アーカイブ", placed: "配置済" }[s]}</option>)}</Select></div>
      </div>
      <div className="mt-1.5 grid grid-cols-2 gap-1.5">
        <div><FieldLabel>{l === "ja" ? "根拠種別" : "EVIDENCE"}</FieldLabel><Select value={node.evidenceBasis || ""} onChange={(e) => onUpdateNode({ evidenceBasis: (e.target.value || undefined) as NodeItem["evidenceBasis"] })}><option value="">-</option>{EVIDENCE_BASES.map((s) => <option key={s} value={s}>{{ experience: "体験", observation: "観察", literature: "文献", inference: "推論", secondary: "二次引用", unverified: "未検証" }[s]}</option>)}</Select></div>
        <div><FieldLabel>{l === "ja" ? "版状態" : "VERSION"}</FieldLabel><Select value={node.versionState || ""} onChange={(e) => onUpdateNode({ versionState: (e.target.value || undefined) as NodeItem["versionState"] })}><option value="">-</option>{VERSION_STATES.map((s) => <option key={s} value={s}>{{ draft: "作業版", published: "公開版", frozen: "凍結版", comparison: "比較版" }[s]}</option>)}</Select></div>
      </div>
      <div className="mt-1.5 grid grid-cols-2 gap-1.5">
        <div><FieldLabel>{l === "ja" ? "資料状態" : "MATERIAL"}</FieldLabel><Select value={node.materialStatus || ""} onChange={(e) => onUpdateNode({ materialStatus: (e.target.value || undefined) as NodeItem["materialStatus"] })}><option value="">-</option>{MATERIAL_STATUSES.map((s) => <option key={s} value={s}>{{ unread: "未読", skimmed: "斜め読み", reading: "読書中", summarized: "要約済", cited: "引用済" }[s]}</option>)}</Select></div>
      </div>
      <div className="mt-1.5 grid grid-cols-3 gap-1.5"><div><FieldLabel>{ui.x}</FieldLabel><Input type="number" step="0.1" value={node.position[0]} onChange={(e) => onUpdateNode({ position: [Number(e.target.value), node.position[1], node.position[2]] })} /></div><div><FieldLabel>{ui.y}</FieldLabel><Input type="number" step="0.1" value={node.position[1]} onChange={(e) => onUpdateNode({ position: [node.position[0], Number(e.target.value), node.position[2]] })} /></div><div><FieldLabel>{ui.z}</FieldLabel><Input type="number" step="0.1" value={node.position[2]} onChange={(e) => onUpdateNode({ position: [node.position[0], node.position[1], Number(e.target.value)] })} /></div></div>
      <div className="mt-1.5 grid grid-cols-[1fr_76px] gap-1.5"><div><FieldLabel>Node Size</FieldLabel><Input type="range" min="0.05" max="2.4" step="0.01" value={node.size} onChange={(e) => onUpdateNode({ size: Number(e.target.value) })} /></div><div><FieldLabel>Size</FieldLabel><Input type="number" min="0.05" max="2.4" step="0.01" value={node.size} onChange={(e) => onUpdateNode({ size: Number(e.target.value) })} /></div></div>
      <div className="mt-1.5 grid grid-cols-[1fr_76px] gap-1.5"><div><FieldLabel>Frame Size</FieldLabel><Input type="range" min="0.3" max="2.6" step="0.01" value={node.frameScale ?? 1} onChange={(e) => onUpdateNode({ frameScale: Number(e.target.value) })} /></div><div><FieldLabel>Frame</FieldLabel><Input type="number" min="0.3" max="2.6" step="0.01" value={node.frameScale ?? 1} onChange={(e) => onUpdateNode({ frameScale: Number(e.target.value) })} /></div></div>
      <div className="mt-1.5"><Button onClick={onSnapToSphere} className="w-full">{ui.snapSphere}</Button></div>
      <div className="mt-1.5"><FieldLabel>Note</FieldLabel><TextArea rows={3} value={node.note} onChange={(e) => onUpdateNode({ note: e.target.value })} placeholder="[[ノード名]] でリンク" /></div>
      {/* Wikilink preview */}
      {node.note && node.note.includes("[[") && topics && (
        <div className="mt-0.5 text-[8px] leading-relaxed" style={{ color: "var(--tw-text-dim)" }}>
          <WikilinkText text={node.note} topics={topics} onNavigate={onNavigateNode} />
        </div>
      )}

      {/* ── Depth / Confidence ── */}
      <Section title="Depth / Confidence" className="mt-1.5">
        <div className="grid grid-cols-2 gap-1.5">
          <div><FieldLabel>Depth (0-10)</FieldLabel><Input type="range" min="0" max="10" step="1" value={node.depth ?? 0} onChange={(e) => onUpdateNode({ depth: Number(e.target.value) })} /></div>
          <div><FieldLabel>{node.depth ?? 0}</FieldLabel><Input type="number" min="0" max="10" step="1" value={node.depth ?? 0} onChange={(e) => onUpdateNode({ depth: Number(e.target.value) })} /></div>
        </div>
        <div className="mt-1.5 grid grid-cols-2 gap-1.5">
          <div><FieldLabel>Confidence</FieldLabel><Input type="range" min="0" max="1" step="0.05" value={node.confidence ?? 0.5} onChange={(e) => onUpdateNode({ confidence: Number(e.target.value) })} /></div>
          <div><FieldLabel>{(node.confidence ?? 0.5).toFixed(2)}</FieldLabel><Input type="number" min="0" max="1" step="0.05" value={node.confidence ?? 0.5} onChange={(e) => onUpdateNode({ confidence: Number(e.target.value) })} /></div>
        </div>
        {/* Confidence Log */}
        <div className="mt-1.5">
          <div className="flex items-center gap-1">
            <Input value={logReason} placeholder="reason for update..." onChange={(e) => setLogReason(e.target.value)} />
            <Button onClick={addConfidenceLog}>+ log</Button>
          </div>
          {node.confidenceLog && node.confidenceLog.length > 0 && (
            <div className="mt-1 space-y-0.5 max-h-[80px] overflow-auto">
              {node.confidenceLog.slice(0, 8).map((entry, i) => (
                <div key={i} className="flex items-center gap-1.5 text-[7px]" style={{ color: "var(--tw-text-muted)" }}>
                  <span style={{ color: "var(--tw-text-dim)" }}>{entry.value.toFixed(2)}</span>
                  <span className="truncate flex-1">{entry.reason}</span>
                  <span>{new Date(entry.date).toLocaleDateString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </Section>

      {/* ── Observer (二階のサイバネティクス) ── */}
      <Section title="Observer" className="mt-1.5">
        <div><FieldLabel>{l === "ja" ? "視点" : "Viewpoint"}</FieldLabel><Input value={node.observer?.viewpoint || ""} placeholder={l === "ja" ? "観測者の視点・立場" : "Observer viewpoint"} onChange={(e) => onUpdateNode({ observer: { ...node.observer, viewpoint: e.target.value || undefined } })} /></div>
        <div className="mt-1"><FieldLabel>{l === "ja" ? "役割" : "Role"}</FieldLabel><Input value={node.observer?.role || ""} placeholder={l === "ja" ? "観測時の役割" : "Role at time of observation"} onChange={(e) => onUpdateNode({ observer: { ...node.observer, role: e.target.value || undefined } })} /></div>
        <div className="mt-1"><FieldLabel>{l === "ja" ? "再評価" : "Re-evaluation"}</FieldLabel><TextArea rows={2} value={node.observer?.reEvaluation || ""} placeholder={l === "ja" ? "当時の解釈 vs 現在の解釈" : "Then vs now"} onChange={(e) => onUpdateNode({ observer: { ...node.observer, reEvaluation: e.target.value || undefined } })} /></div>
      </Section>

      {/* ── Hypothesis Stage (アブダクション) ── */}
      <Section title="Hypothesis" className="mt-1.5">
        <FieldLabel>{l === "ja" ? "仮説段階" : "Stage"}</FieldLabel>
        <Select value={node.hypothesisStage || ""} onChange={(e) => onUpdateNode({ hypothesisStage: (e.target.value || undefined) as NodeItem["hypothesisStage"] })}>
          <option value="">-</option>
          {HYPOTHESIS_STAGES.map((s) => <option key={s} value={s}>{HYPOTHESIS_STAGE_LABELS[s][l]}</option>)}
        </Select>
      </Section>

      {/* ── SECI Phase (知識創造) ── */}
      <Section title="SECI Phase" className="mt-1.5">
        <FieldLabel>{l === "ja" ? "知識フェーズ" : "Knowledge Phase"}</FieldLabel>
        <Select value={node.knowledgePhase || ""} onChange={(e) => onUpdateNode({ knowledgePhase: (e.target.value || undefined) as NodeItem["knowledgePhase"] })}>
          <option value="">-</option>
          {KNOWLEDGE_PHASES.map((p) => <option key={p} value={p}>{KNOWLEDGE_PHASE_LABELS[p][l]}</option>)}
        </Select>
      </Section>

      {/* ── Membership (境界思考) ── */}
      <Section title="Membership" className="mt-1.5">
        <FieldLabel>{l === "ja" ? "所属状態" : "Status"}</FieldLabel>
        <Select value={node.membershipStatus || ""} onChange={(e) => onUpdateNode({ membershipStatus: (e.target.value || undefined) as NodeItem["membershipStatus"] })}>
          <option value="">-</option>
          {MEMBERSHIP_STATUSES.map((m) => <option key={m} value={m}>{MEMBERSHIP_STATUS_LABELS[m][l]}</option>)}
        </Select>
      </Section>

      {/* ── Extensions (Management Method Layer) ── */}
      {activeMethods && activeMethods.length > 0 && (
        <ExtensionsEditor
          activeMethods={activeMethods}
          extensions={node.extensions || {}}
          lang={l}
          onUpdateExtensions={(next) => onUpdateNode({ extensions: Object.keys(next).length > 0 ? next : undefined })}
        />
      )}

      {/* ── Tags ── */}
      <Section title="Tags" className="mt-1.5">
        <Input value={tagsStr} placeholder="tag1, tag2, tag3" onChange={(e) => onUpdateNode({ tags: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })} />
        {node.tags && node.tags.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1">
            {node.tags.map((tag, i) => (
              <span key={i} className="rounded-full border px-1.5 py-0.5 text-[7px]" style={{ borderColor: "var(--tw-border)", background: "var(--tw-bg-card)", color: "var(--tw-text-dim)" }}>{tag}</span>
            ))}
          </div>
        )}
      </Section>

      {/* ── Task ── */}
      <Section title="Task" className="mt-1.5">
        {!hasTask ? (
          <Button onClick={() => onUpdateNode({ task: { status: "todo" } })} className="w-full">Make Task</Button>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-1.5">
              <div><FieldLabel>Status</FieldLabel><Select value={node.task!.status} onChange={(e) => onUpdateNode({ task: { ...node.task!, status: e.target.value as NodeTask["status"] } })}>{TASK_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}</Select></div>
              <div><FieldLabel>Priority</FieldLabel><Input type="number" min="0" max="10" step="1" value={node.task!.priority ?? 0} onChange={(e) => onUpdateNode({ task: { ...node.task!, priority: Number(e.target.value) } })} /></div>
            </div>
            <div className="mt-1.5"><FieldLabel>Deadline</FieldLabel><Input type="date" value={node.task!.deadline || ""} onChange={(e) => onUpdateNode({ task: { ...node.task!, deadline: e.target.value || undefined } })} /></div>
            <div className="mt-1.5"><Button danger onClick={() => onUpdateNode({ task: undefined })} className="w-full">Remove Task</Button></div>
          </>
        )}
      </Section>

      {/* ── URLs ── */}
      <Section title="URLs" className="mt-1.5">
        <UrlPanel urls={node.linkedUrls || []} onUpdateUrls={(urls) => onUpdateNode({ linkedUrls: urls.length > 0 ? urls : undefined })} lang={l} />
      </Section>

      {node.createdAt && (
        <div className="mt-1.5 text-[7px]" style={{ color: "var(--tw-text-muted)" }}>
          created: {new Date(node.createdAt).toLocaleDateString()} / updated: {node.updatedAt ? new Date(node.updatedAt).toLocaleDateString() : "-"}
        </div>
      )}
    </div>
  );
}
