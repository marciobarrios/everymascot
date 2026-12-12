import { Avatar, Style, type StyleOptions } from "@dicebear/core";
import type { Item } from "@/lib/types";
import { loadDicebearDefinition } from "@/lib/dicebear-styles";

export type DicebearDefinition = {
  meta?: { license?: { name?: string; text?: string; url?: string } };
  colors?: Record<string, unknown>;
  components?: Record<string, unknown>;
};

export type DicebearRequest = {
  slug: string;
  seed: string;
  size: number;
  accent: boolean;
  animated: boolean;
};

const PADEL_BACKGROUND = "e7f3ec";
const PADEL_CLOTH: Record<string, string> = {
  clothes: "1f7a4d",
  clothing: "1f7a4d",
  shirt: "1f7a4d",
  jacket: "1f7a4d",
  top: "1f7a4d",
  collar: "d4652f",
  accent: "e6c229",
};

const styleCache = new Map<string, Style<DicebearDefinition>>();
const svgCache = new Map<string, string>();

export function dicebearPreview(item: Item): { slug: string; seed: string } | null {
  if (item.source_id !== "dicebear") return null;
  try {
    const url = new URL(item.image_url);
    const parts = url.pathname.split("/").filter(Boolean);
    const slug = parts[1];
    if (!slug) return null;
    return { slug, seed: url.searchParams.get("seed") || "padelaso" };
  } catch {
    return null;
  }
}

function optionsFor(request: DicebearRequest, definition: DicebearDefinition, accent: boolean): StyleOptions<DicebearDefinition> {
  const options: Record<string, unknown> = {
    seed: request.seed || "padelaso",
    size: request.size,
    animation: request.animated,
    animationRespectReducedMotion: true,
  };
  if (accent) {
    options.backgroundColor = [PADEL_BACKGROUND];
    const colors = definition.colors ?? {};
    for (const [key, hex] of Object.entries(PADEL_CLOTH)) {
      if (key in colors) options[`${key}Color`] = [hex];
    }
  }
  return options as StyleOptions<DicebearDefinition>;
}

export async function renderDicebearSvg(request: DicebearRequest): Promise<string> {
  const key = JSON.stringify(request);
  const cached = svgCache.get(key);
  if (cached) return cached;
  const definition = await loadDicebearDefinition(request.slug);
  let style = styleCache.get(request.slug);
  if (!style) {
    style = new Style(definition);
    styleCache.set(request.slug, style);
  }
  const attempts = request.accent
    ? [optionsFor(request, definition, true), optionsFor(request, definition, false)]
    : [optionsFor(request, definition, false)];
  let last: unknown;
  for (const options of attempts) {
    try {
      const svg = new Avatar(style, options).toString();
      svgCache.set(key, svg);
      return svg;
    } catch (error) {
      last = error;
    }
  }
  throw last instanceof Error ? last : new Error(`Could not draw ${request.slug}`);
}
