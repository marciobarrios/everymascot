import { goodForUserAvatars } from "@/lib/avatar-fit";
import { attributionNeed } from "@/lib/licence";
import type { Item, Source } from "@/lib/types";

export const STYLE_TAGS = [
  "animal",
  "human",
  "robot",
  "monster",
  "cute",
  "chibi",
  "3d",
  "glossy",
  "flat",
  "pixel",
  "minimal",
  "outline",
  "geometric",
  "sports",
  "illustrated",
  "retro",
  "cartoon",
  "hand-drawn",
  "blob",
  "plush",
] as const;

export type Filters = {
  sources: string[];
  licences: string[];
  commercialOnly: boolean;
  attribution: "any" | "required" | "not";
  formats: string[];
  animated: "any" | "yes" | "no";
  tags: string[];
  hideAbstract: boolean;
  goodForAvatars: boolean;
};

export const defaultFilters: Filters = {
  sources: [],
  licences: [],
  commercialOnly: false,
  attribution: "any",
  formats: [],
  animated: "any",
  tags: [],
  hideAbstract: true,
  goodForAvatars: false,
};

export function filterItems(items: Item[], sourceById: Map<string, Source>, filters: Filters): Item[] {
  return items.filter((item) => {
    const source = sourceById.get(item.source_id);
    if (!source) return false;
    if (filters.hideAbstract && item.tags.includes("abstract")) return false;
    if (filters.sources.length > 0 && !filters.sources.includes(item.source_id)) return false;
    if (filters.licences.length > 0 && !filters.licences.includes(item.licence)) return false;
    if (filters.formats.length > 0 && !filters.formats.includes(item.format)) return false;
    if (filters.commercialOnly && source.commercial !== true) return false;
    if (filters.animated === "yes" && !item.animated) return false;
    if (filters.animated === "no" && item.animated) return false;
    if (filters.tags.length > 0 && !filters.tags.every((tag) => item.tags.includes(tag))) return false;
    if (filters.goodForAvatars && !goodForUserAvatars(item, source)) return false;
    if (filters.attribution !== "any") {
      const need = attributionNeed(item, source);
      const required = need === "required";
      if (filters.attribution === "required" && !required) return false;
      if (filters.attribution === "not" && required) return false;
    }
    return true;
  });
}
