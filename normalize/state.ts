import type { AppState, JournalEntry } from "../types";
import { deepClone } from "../utils/clone";
import { INITIAL_STATE } from "../constants/initial-state";
import { normalizeTopicItem } from "./topic";
import { normalizeTopicLinks } from "./topic-links";
import { newId } from "../utils/id";

function normalizeJournalEntry(entry: Partial<JournalEntry> | null | undefined): JournalEntry | null {
  if (!entry || typeof entry.date !== "string") return null;
  const now = new Date().toISOString();
  return {
    id: entry.id || newId("journal"),
    date: entry.date,
    body: entry.body || "",
    linkedNodeIds: Array.isArray(entry.linkedNodeIds) ? entry.linkedNodeIds : [],
    linkedTopicIds: Array.isArray(entry.linkedTopicIds) ? entry.linkedTopicIds : [],
    mood: typeof entry.mood === "string" ? entry.mood : undefined,
    tags: Array.isArray(entry.tags) ? entry.tags.filter((t): t is string => typeof t === "string") : [],
    createdAt: typeof entry.createdAt === "string" ? entry.createdAt : now,
    updatedAt: typeof entry.updatedAt === "string" ? entry.updatedAt : now,
  };
}

function normalizeJournals(journals: unknown): JournalEntry[] {
  if (!Array.isArray(journals)) return [];
  return journals.map((e) => normalizeJournalEntry(e)).filter((e): e is JournalEntry => e !== null);
}

export function normalizeState(input: AppState | null | undefined): AppState {
  if (!input || !Array.isArray(input.topics)) {
    return createFallbackAppState();
  }

  const topicLinks = Array.isArray(input.topicLinks) ? input.topicLinks : [];
  const topics = input.topics.map((topic, index) => normalizeTopicItem(topic, index));
  const validTopicIds = new Set(topics.map((topic) => topic.id));
  const normalizedTopicLinks = normalizeTopicLinks(topicLinks, validTopicIds);
  const journals = normalizeJournals((input as any).journals);

  const managementMethods = Array.isArray((input as any).managementMethods) ? (input as any).managementMethods : undefined;
  const eventLog = Array.isArray((input as any).eventLog) ? (input as any).eventLog : undefined;

  const bookmarks = Array.isArray((input as any).bookmarks) ? (input as any).bookmarks : [];
  const layoutPresets = Array.isArray((input as any).layoutPresets) ? (input as any).layoutPresets : [];
  const smartFolders = Array.isArray((input as any).smartFolders) ? (input as any).smartFolders : undefined;
  const conversionQueue = Array.isArray((input as any).conversionQueue) ? (input as any).conversionQueue : undefined;
  const bundles = Array.isArray((input as any).bundles) ? (input as any).bundles : undefined;

  return { topics, topicLinks: normalizedTopicLinks, journals, managementMethods, eventLog, bookmarks, layoutPresets, smartFolders, conversionQueue, bundles };
}

export function createFallbackAppState(): AppState {
  return deepClone(INITIAL_STATE);
}
