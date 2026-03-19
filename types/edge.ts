/** 矛盾・対立タイプ（二階のサイバネティクス + 境界思考） */
export const CONTRADICTION_TYPES = ["direct", "conditional", "contextual", "temporal", "definitional", "unresolved"] as const;
export type ContradictionType = (typeof CONTRADICTION_TYPES)[number];

/** 変換演算タイプ（SECIモデル + システム思考） */
export const TRANSFORM_OPS = ["integrate", "split", "abstract", "concretize", "invert", "oppose", "metaphorize", "taskify", "create", "question"] as const;
export type TransformOp = (typeof TRANSFORM_OPS)[number];

export type EdgeItem = {
  id: string;
  from: string;
  to: string;
  relation: string;
  meaning: string;
  weight: number;
  visible?: boolean;
  /** 矛盾・対立タイプ */
  contradictionType?: ContradictionType;
  /** 変換演算タイプ */
  transformOp?: TransformOp;
};
