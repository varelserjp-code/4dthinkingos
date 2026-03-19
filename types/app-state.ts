import type { TopicItem, TopicLinkItem } from "./topic";
import type { JournalEntry } from "./journal";
import type { ManagementMethod } from "./management-method";
import type { EventLogEntry } from "./event-log";
import type { BundleItem } from "./bundle";

export type CanvasBookmark = {
  id: string;
  label: string;
  topicId: string;
  nodeId?: string;
  viewType: string;
  createdAt: string;
};

export type LayoutPreset = {
  id: string;
  label: string;
  splitMode: string;
  panes: { view: string }[];
};

export type SmartFolder = {
  id: string;
  label: string;
  builtin?: boolean;
  filter: {
    intakeStatus?: string;
    workStatus?: string;
    type?: string;
    hasEdges?: boolean;
    hasExtensions?: boolean;
    staleDays?: number;
    lowConfidence?: number;
    evidenceBasis?: string;
    textMatch?: string;
  };
};

export type ConversionItem = {
  id: string;
  sourceTopicId: string;
  sourceNodeId: string;
  sourceLabel: string;
  targetType: string; // "task" | "hypothesis" | "definition" | "work-idea" | "material" | "split" | "merge"
  status: "pending" | "review" | "ready" | "hold" | "done" | "cancelled";
  note?: string;
  createdAt: string;
};

export type AppState = {
  topics: TopicItem[];
  topicLinks: TopicLinkItem[];
  journals: JournalEntry[];
  managementMethods?: ManagementMethod[];
  /** 自動イベントログ（最新が先頭） */
  eventLog?: EventLogEntry[];
  bookmarks?: CanvasBookmark[];
  layoutPresets?: LayoutPreset[];
  smartFolders?: SmartFolder[];
  conversionQueue?: ConversionItem[];
  /** Bundle: 横断的作業束 */
  bundles?: BundleItem[];
};

export type PersistEnvelope = {
  version: number;
  savedAt: string;
  state: AppState;
};

export type ImportResult = {
  ok: boolean;
  topic?: TopicItem;
  source: string;
  message: string;
};
