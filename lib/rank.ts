import type { Item } from "@/lib/types";

const STOP = new Set([
  "a",
  "an",
  "the",
  "for",
  "of",
  "with",
  "and",
  "or",
  "to",
  "in",
  "on",
  "from",
  "into",
  "some",
  "my",
  "your",
]);

const ALIASES: Record<string, string[]> = {
  sporty: ["sports", "sport"],
  sport: ["sports"],
  sports: ["sport"],
  athletic: ["sports"],
  shiny: ["glossy"],
  pixelated: ["pixel"],
  pixels: ["pixel"],
  threed: ["3d"],
};

export type ScoredItem = {
  item: Item;
  index: number;
  score: number;
  keyword: number;
  cosine: number;
  nameHit: number;
};

function norm(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function expand(token: string): string[] {
  const out = new Set<string>([token]);
  if (token.length > 4 && token.endsWith("s") && !token.endsWith("ss")) out.add(token.slice(0, -1));
  if (token.length > 5 && token.endsWith("es")) out.add(token.slice(0, -2));
  for (const alias of ALIASES[token] ?? []) out.add(alias);
  return [...out];
}

function tokenScore(token: string, name: string, tags: string[], description: string, source: string): number {
  let best = 0;
  for (const alt of expand(token)) {
    if (alt.length < 2) continue;
    if (name.includes(alt)) best = Math.max(best, alt.length >= 4 ? 1 : 0.9);
    for (const tag of tags) {
      if (tag === alt) best = Math.max(best, 0.86);
      else if (alt.length >= 4 && (tag.includes(alt) || alt.includes(tag))) best = Math.max(best, 0.8);
    }
    if (alt.length >= 3 && description.includes(alt)) best = Math.max(best, 0.48);
    if (alt.length >= 3 && source.includes(alt)) best = Math.max(best, 0.36);
  }
  return best;
}

export function keywordParts(
  item: Item,
  sourceName: string,
  query: string,
): { keyword: number; nameHit: number } {
  const q = norm(query);
  const name = norm(item.name);
  if (!q) return { keyword: 0, nameHit: 0 };
  const nameHit = name === q ? 1 : name.includes(q) && q.length >= 3 ? 0.98 : 0;
  const tokens = q.split(" ").filter((token) => token.length > 1 && !STOP.has(token));
  if (tokens.length === 0) return { keyword: nameHit, nameHit };
  const tags = item.tags.map(norm);
  const description = norm(item.description);
  const source = norm(sourceName);
  const scores = tokens.map((token) => tokenScore(token, name, tags, description, source));
  const max = Math.max(...scores);
  const mean = scores.reduce((sum, score) => sum + score, 0) / scores.length;
  const hits = scores.filter((score) => score >= 0.48).length;
  const coverage = hits / scores.length;
  const blended = max * 0.35 + mean * 0.65;
  return { keyword: Math.max(nameHit, blended * (0.4 + 0.6 * coverage)), nameHit };
}

function dot(left: Float32Array, right: Float32Array): number {
  const length = Math.min(left.length, right.length);
  let sum = 0;
  for (let index = 0; index < length; index += 1) sum += left[index] * right[index];
  return sum;
}

function blend(keyword: number, nameHit: number, cosine: number): number {
  if (nameHit >= 0.98) return 2 + nameHit + Math.max(cosine, 0) * 0.01;
  return 0.62 * Math.max(cosine, 0) + 0.38 * keyword;
}

function keep(row: ScoredItem, semantic: boolean, relaxed: boolean): boolean {
  if (row.nameHit >= 0.98) return true;
  if (!semantic) return row.keyword >= (relaxed ? 0.42 : 0.58);
  if (relaxed) return row.keyword >= 0.4 || row.cosine >= 0.34;
  return row.keyword >= 0.58 || row.cosine >= 0.48 || (row.keyword >= 0.52 && row.cosine >= 0.46);
}

export function scoreItems(
  items: Item[],
  sourceName: (sourceId: string) => string,
  query: string,
  vectors: Map<string, Float32Array> | null,
  queryVector: Float32Array | null,
): ScoredItem[] {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const semantic = Boolean(queryVector && vectors);
  const scored: ScoredItem[] = items.map((item, index) => {
    const parts = keywordParts(item, sourceName(item.source_id), trimmed);
    const vector = semantic ? vectors?.get(item.id) : undefined;
    const cosine = queryVector && vector ? dot(queryVector, vector) : 0;
    const score = semantic ? blend(parts.keyword, parts.nameHit, cosine) : parts.nameHit >= 0.98 ? 2 + parts.nameHit : parts.keyword;
    return { item, index, score, keyword: parts.keyword, cosine, nameHit: parts.nameHit };
  });
  let chosen = scored.filter((row) => keep(row, semantic, false));
  const confident = chosen.some((row) => row.nameHit >= 0.98 || row.keyword >= 0.65 || row.cosine >= 0.48);
  if (chosen.length < 6 && !confident) chosen = scored.filter((row) => keep(row, semantic, true));
  chosen.sort((a, b) => b.score - a.score || a.index - b.index);
  return chosen;
}

export function rankItems(
  items: Item[],
  sourceName: (sourceId: string) => string,
  query: string,
  vectors: Map<string, Float32Array> | null,
  queryVector: Float32Array | null,
): Item[] {
  if (!query.trim()) return items;
  return scoreItems(items, sourceName, query, vectors, queryVector).map((row) => row.item);
}
