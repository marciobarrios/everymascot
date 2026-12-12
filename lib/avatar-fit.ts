import type { Item, Source } from "@/lib/types";

/**
 * Catalog rows that suit distinct player avatars.
 * The set is the owner's list, limited to rows that allow commercial use
 * and are not tagged abstract. Boring Avatars, Big Heads and Open Mascot
 * Studio have no harvested stills; they appear in the studio instead.
 */
export function goodForUserAvatars(item: Item, source: Source): boolean {
  if (source.commercial !== true) return false;
  if (item.tags.includes("abstract")) return false;
  if (item.source_id === "dicebear") return true;
  if (item.source_id === "koboyo-page-mascot") return true;
  if (item.source_id === "fluent-emoji" && item.tags.includes("animal")) return true;
  if (item.source_id === "kenney" && item.name === "Kenney Mini Characters") return true;
  return false;
}
