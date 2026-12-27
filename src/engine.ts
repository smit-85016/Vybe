import { type Item, type State, ownerOf } from "./catalog";
export const toggle = (arr: string[], id: string) =>
  arr.includes(id) ? arr.filter((v) => v !== id) : [id, ...arr];
export const tokens = (text: string) =>
  text
    .toLowerCase()
    .match(/[\p{L}\p{N}]{3,}/gu)
    ?.filter(
      (s) =>
        ![
          "the",
          "and",
          "with",
          "for",
          "this",
          "into",
          "that",
          "what",
          "your",
          "from",
          "how",
        ].includes(s),
    ) || [];
export function allowed(p: Item, s: State) {
  return (
    !s.hidden.includes(p.id) &&
    !s.muted.includes(p.topic) &&
    !s.blocked.includes(ownerOf(p))
  );
}
export function search(p: Item, q: string) {
  const hay = [
    p.title,
    p.author,
    p.topic,
    p.content,
    p.format,
    ...(p.tags || []),
  ]
    .join(" ")
    .toLowerCase();
  return q
    .toLowerCase()
    .replace(/^[@#]/, "")
    .trim()
    .split(/\s+/)
    .every((w) => hay.includes(w));
}
// TF-IDF vectors for matching across formats. Do not send search queries to the server.
type Vector = Map<string, number>;
function encode(items: Item[]) {
  const df: Vector = new Map();
  const docs = items.map((p) => {
    const words = tokens(
      [
        p.title,
        p.title,
        p.topic,
        p.topic,
        ...(p.tags || []),
        p.content.slice(0, 260),
      ].join(" "),
    );
    const tf: Vector = new Map();
    for (const w of words) tf.set(w, (tf.get(w) || 0) + 1);
    for (const w of tf.keys()) df.set(w, 1 + (df.get(w) || 0));
    return tf;
  });
  return docs.map((doc) => {
    let norm = 0;
    for (const [w, count] of doc) {
      const value =
        (1 + Math.log(count)) *
        (1 + Math.log((items.length + 1) / ((df.get(w) || 0) + 1)));
      norm += value * value;
      doc.set(w, value);
    }
    for (const [w, value] of doc) doc.set(w, value / (Math.sqrt(norm) || 1));
    return doc;
  });
}
const similarity = (a: Vector, b: Vector) => {
  let dot = 0;
  for (const [w, f] of a) dot += f * (b.get(w) || 0);
  return dot;
};
export function recommend(
  items: Item[],
  s: State,
  peers: Record<string, number>,
  lastTopic: string,
  now: number,
) {
  const vectors = encode(items),
    profile: Vector = new Map(),
    affinities = new Map<string, number>();
  const evidence = items.map((p, i) => {
    if (!allowed(p, s) || s.paused) return 0;
    const h = s.history.find((h) => h.id === p.id);
    const weight =
      (s.saved.includes(p.id) ? 2 : 0) +
      (s.liked.includes(p.id) ? 1.5 : 0) +
      (h ? h.interest * Math.exp(-Math.max(0, now - h.t) / (7 * 86400000)) : 0);
    if (weight) {
      affinities.set(p.topic, (affinities.get(p.topic) || 0) + weight);
      for (const [w, val] of vectors[i])
        profile.set(w, (profile.get(w) || 0) + weight * val);
    }
    return weight;
  });
  const picks = items
    .map((p, i) => {
      const why: [number, string][] = [
        [0, "An editor’s pick for your starter feed."],
      ];
      if (s.interests.includes(p.topic))
        why.push([7, "You picked " + p.topic + " as an interest."]);
      if (s.joined.includes(p.topic))
        why.push([3, "You joined the " + p.topic + " community."]);
      if (s.follow.includes(ownerOf(p)))
        why.push([6, "You follow " + p.author + "."]);
      if (!s.paused && lastTopic === p.topic)
        why.push([2, "Related to a topic you searched for this session."]);
      if (!s.paused && peers[p.id])
        why.push([
          Math.min(4, Math.log2(peers[p.id] + 1)),
          "Readers with similar interests liked or saved this.",
        ]);
      const affinity = (affinities.get(p.topic) || 0) - evidence[i];
      if (affinity > 0)
        why.push([
          Math.min(5, affinity * 1.6),
          "You recently engaged with " + p.topic.toLowerCase() + " posts.",
        ]);
      const sim = similarity(vectors[i], profile) - evidence[i];
      if (sim > 0.05)
        why.push([
          Math.min(4, sim * 3),
          "Shares themes with posts you enjoyed.",
        ]);
      if (p.mine) why.push([12, "You created this post here."]);
      if (p.created && now - p.created < 86400000)
        why.push([1.2, "Created within the last day."]);
      const score =
        why.reduce((a, b) => a + b[0], 0) -
        i * 0.25 -
        (s.less.includes(p.format) ? 14 : 0) -
        (s.history.some((h) => h.id === p.id) && !s.paused ? 1.1 : 0);
      return { p, score, reason: why.sort((a, b) => b[0] - a[0])[0][1] };
    })
    .filter(({ p }) => allowed(p, s))
    .sort((a, b) => b.score - a.score);
  const order: Item[] = [];
  const reasons: Record<string, string> = {};
  const interval = s.variety
    ? Math.max(2, Math.round(100 / s.variety))
    : Infinity;
  while (picks.length) {
    const surprise =
      (order.length + 1) % interval === 0 &&
      (s.interests.length || affinities.size);
    const recent = order.slice(-2);
    let idx = surprise
      ? picks.findIndex(
          ({ p }) =>
            !s.interests.includes(p.topic) &&
            !affinities.has(p.topic) &&
            !s.less.includes(p.format) &&
            !recent.some(
              (r) => r.topic === p.topic || ownerOf(r) === ownerOf(p),
            ),
        )
      : -1;
    let explore = idx >= 0;
    if (idx < 0)
      idx = picks.findIndex(
        ({ p, score }) =>
          score > picks[0].score - 2.5 &&
          !recent.some((r) => ownerOf(r) === ownerOf(p)) &&
          !(recent.length === 2 && recent.every((r) => r.topic === p.topic)),
      );
    const [n] = picks.splice(Math.max(idx, 0), 1);
    order.push(n.p);
    reasons[n.p.id] = explore
      ? "A new topic to explore, based on the variety setting in Tune feed."
      : n.reason;
  }
  return { order, reasons };
}
export function related(p: Item, items: Item[], s: State) {
  const choices = items.filter((q) => q.id !== p.id && allowed(q, s));
  const [seed, ...vectors] = encode([p, ...choices]);
  return choices
    .map((q, i) => ({
      q,
      score:
        (p.related?.includes(q.id) ? 12 - p.related.indexOf(q.id) : 0) +
        (q.topic === p.topic ? 2 : 0) +
        4 * similarity(seed, vectors[i]) +
        (q.format !== p.format ? 1 : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((k) => k.q);
}
