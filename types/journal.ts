export type JournalEntry = {
  id: string;
  /** 日付 YYYY-MM-DD */
  date: string;
  /** 本文（自由記述） */
  body: string;
  /** 関連ノードID群 */
  linkedNodeIds?: string[];
  /** 関連トピック（球体）ID群 */
  linkedTopicIds?: string[];
  /** 気分・状態（ユーザー自由入力 or 数値） */
  mood?: string;
  /** 自由タグ */
  tags?: string[];
  /** 作成日時 ISO */
  createdAt: string;
  /** 更新日時 ISO */
  updatedAt: string;
};
