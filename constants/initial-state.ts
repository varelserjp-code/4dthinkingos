import type { AppState } from "../types";
import { createDefaultTopicStyle } from "./defaults";
import { normalizeSourceFilename } from "../utils/slug";

export const INITIAL_STATE: AppState = {
  topics: [
    {
      id: "t1",
      title: "自己認識",
      folder: "内省",
      description: "思考の球体",
      axisPreset: { x: "自己 ↔ 外界", y: "過去 ↔ 未来", z: "暗黙 ↔ 明示" },
      workspace: { x: 24, y: 28, size: 116 },
      style: createDefaultTopicStyle(),
      history: [],
      paraCategory: "Resources",
      mustOneNodeId: null,
      sourceFile: normalizeSourceFilename("自己認識"),
      unresolvedTopicLinks: [],
      nodes: [
        { id: "n1", label: "疲労", type: "感情", tense: "現在", position: [-2.1, 0.1, 1.2], note: "身体の重さ。", size: 0.6, frameScale: 1, group: "core", layer: "h1" },
        { id: "n2", label: "本当の望み", type: "問い", tense: "現在", position: [0.2, 1.8, -0.6], note: "回復しつつ制作したい。", size: 0.7, frameScale: 1, group: "core", layer: "h1" },
        { id: "n3", label: "回復", type: "理想", tense: "未来", position: [2.0, 1.2, 1.1], note: "状態を戻す。", size: 0.75, frameScale: 1, group: "future", layer: "h1" },
      ],
      edges: [
        { id: "e1", from: "n1", to: "n2", relation: "問題提起", meaning: "疲労が問いを生む", weight: 1, visible: true },
        { id: "e2", from: "n2", to: "n3", relation: "到達点", meaning: "望みの行き先", weight: 1, visible: true },
      ],
    },
    {
      id: "t2",
      title: "作品構想",
      folder: "制作",
      description: "テーマの構造化",
      axisPreset: { x: "個人 ↔ 社会", y: "過去 ↔ 未来", z: "抽象 ↔ 具体" },
      workspace: { x: 60, y: 42, size: 112 },
      style: createDefaultTopicStyle(),
      history: [],
      paraCategory: "Projects",
      mustOneNodeId: null,
      sourceFile: normalizeSourceFilename("作品構想"),
      unresolvedTopicLinks: [],
      nodes: [
        { id: "m1", label: "慈愛", type: "主張", tense: "現在", position: [0.1, 1.2, 0.8], note: "核テーマ。", size: 0.7, frameScale: 1, group: "core", layer: "h1" },
        { id: "m2", label: "反証", type: "反対意見", tense: "現在", position: [-1.8, -0.1, -0.8], note: "感傷性への批判。", size: 0.6, frameScale: 1, group: "counter", layer: "h1" },
        { id: "m3", label: "観客変容", type: "理想", tense: "未来", position: [1.9, 1.1, 1.0], note: "鑑賞後の変化。", size: 0.7, frameScale: 1, group: "future", layer: "h1" },
      ],
      edges: [
        { id: "me1", from: "m1", to: "m2", relation: "反論", meaning: "批判を含む", weight: 1, visible: true },
        { id: "me2", from: "m1", to: "m3", relation: "到達点", meaning: "目標変化", weight: 1, visible: true },
      ],
    },
  ],
  topicLinks: [
    { id: "tl1", from: "t1", to: "t2", relation: "影響", meaning: "内省が作品構想へ影響" },
  ],
  journals: [],
};
