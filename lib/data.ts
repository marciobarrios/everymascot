import itemsJson from "@/data/items.json";
import sourcesJson from "@/data/sources.json";
import generatorsJson from "@/data/generators.json";
import type { Generator, Item, Source } from "@/lib/types";

export const items = itemsJson as Item[];
export const sources = sourcesJson as Source[];
export const generators = generatorsJson as Generator[];

export const sourceById = new Map(sources.map((source) => [source.id, source]));
export const generatorById = new Map(generators.map((generator) => [generator.source_id, generator]));

export function sourceOf(item: Item): Source {
  const source = sourceById.get(item.source_id);
  if (!source) {
    throw new Error(`Missing source ${item.source_id} for ${item.id}`);
  }
  return source;
}

export function sourceName(sourceId: string): string {
  return sourceById.get(sourceId)?.name ?? sourceId;
}
