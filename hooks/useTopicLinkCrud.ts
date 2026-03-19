import type { AppState, TopicItem, TopicLinkItem, UnresolvedTopicLink } from "../types";
import { newId } from "../utils/id";
import { appendTopicLinkIfMissing, createTopicLinkItem, removeTopicLinkById, resolveUnresolvedTopicLinkInState } from "../graph-ops/topic-links-crud";

export function useTopicLinkCrud({
  selectedTopic,
  selectedUnresolvedTopicLinks,
  updateTopicLinksState,
  updateState,
  topicLinkEditor,
}: {
  selectedTopic: TopicItem | undefined;
  selectedUnresolvedTopicLinks: UnresolvedTopicLink[];
  updateTopicLinksState: (updater: (links: TopicLinkItem[]) => TopicLinkItem[]) => void;
  updateState: (updater: (draft: AppState) => AppState) => void;
  topicLinkEditor: {
    newTopicLinkTarget: string;
    newTopicLinkRelation: string;
    newTopicLinkMeaning: string;
    resetTopicLinkForm: () => void;
  };
}) {
  const addTopicLink = () => {
    if (!selectedTopic || !topicLinkEditor.newTopicLinkTarget || !topicLinkEditor.newTopicLinkMeaning.trim()) return;
    updateTopicLinksState((ls) => appendTopicLinkIfMissing(ls, createTopicLinkItem({
      id: newId("topic-link"),
      from: selectedTopic.id,
      to: topicLinkEditor.newTopicLinkTarget,
      relation: topicLinkEditor.newTopicLinkRelation,
      meaning: topicLinkEditor.newTopicLinkMeaning.trim(),
    })));
    topicLinkEditor.resetTopicLinkForm();
  };

  const deleteTopicLink = (id: string) => {
    updateTopicLinksState((ls) => removeTopicLinkById(ls, id));
  };

  const resolveUnresolvedTopicLink = (idx: number, tid: string) => {
    if (!selectedTopic || !tid) return;
    const ref = selectedUnresolvedTopicLinks[idx];
    if (!ref) return;
    updateState((p) => resolveUnresolvedTopicLinkInState(p, selectedTopic.id, ref, tid, idx));
  };

  return { addTopicLink, deleteTopicLink, resolveUnresolvedTopicLink };
}
