import type { TopicItem } from "../types";

export function computePageRank(topic: TopicItem | null) {
  const nodes = topic?.nodes || [];
  if (!nodes.length) return new Map<string, number>();
  const ids = nodes.map((n) => n.id);
  const idToIndex = new Map(ids.map((id, i) => [id, i]));
  const n = ids.length;
  const out = Array.from({ length: n }, () => [] as number[]);
  (topic?.edges || []).forEach((edge) => {
    if (edge.visible === false) return;
    const from = idToIndex.get(edge.from);
    const to = idToIndex.get(edge.to);
    if (from == null || to == null) return;
    out[from].push(to);
    out[to].push(from);
  });
  let pr = Array(n).fill(1 / n);
  const d = 0.85;
  for (let iter = 0; iter < 20; iter += 1) {
    const next = Array(n).fill((1 - d) / n);
    for (let i = 0; i < n; i += 1) {
      if (!out[i].length) {
        const share = (d * pr[i]) / n;
        for (let j = 0; j < n; j += 1) next[j] += share;
      } else {
        const share = (d * pr[i]) / out[i].length;
        out[i].forEach((j) => { next[j] += share; });
      }
    }
    pr = next;
  }
  return new Map(ids.map((id, i) => [id, pr[i]]));
}
