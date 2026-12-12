import type { DicebearDefinition } from "./dicebear";

export const DICEBEAR_SLUGS = [
  "adventurer",
  "adventurer-neutral",
  "avataaars",
  "avataaars-neutral",
  "bears",
  "big-ears",
  "big-ears-neutral",
  "big-smile",
  "blobs",
  "bottts",
  "bottts-neutral",
  "cameo",
  "cats",
  "clay",
  "constellation",
  "critters",
  "croodles",
  "croodles-neutral",
  "cutouts",
  "disco",
  "dogs",
  "dylan",
  "fun-emoji",
  "gaze",
  "gaze-3d",
  "glass",
  "glyphs",
  "icons",
  "identicon",
  "initial-face",
  "initials",
  "jonna",
  "jonna-kids",
  "landscape",
  "line-face",
  "loops",
  "lorelei",
  "lorelei-neutral",
  "marbles",
  "micah",
  "miniavs",
  "moods",
  "notionists",
  "notionists-neutral",
  "open-peeps",
  "patchwork",
  "personas",
  "pixel-art",
  "pixel-art-neutral",
  "pixelbot",
  "planets",
  "rings",
  "shadows",
  "shape-face",
  "shape-grid",
  "shapes",
  "skyline",
  "slice",
  "sprouts",
  "squircles",
  "stack",
  "stripes",
  "thumbs",
  "toon-head",
  "triangles",
  "voxel-art",
  "voxel-bot",
  "waves",
  "weave"
] as const;

export function loadDicebearDefinition(slug: string): Promise<DicebearDefinition> {
  return loadModule(slug).then((mod) => {
    const wrapped = mod as { default?: DicebearDefinition };
    const value = wrapped.default ?? (mod as unknown as DicebearDefinition);
    if (!value || typeof value !== "object") {
      throw new Error(`Empty DiceBear style: ${slug}`);
    }
    return value;
  });
}

function loadModule(slug: string): Promise<{ default?: DicebearDefinition }> {
  switch (slug) {
    case "adventurer": return import("@dicebear/styles/adventurer.json") as Promise<{ default: DicebearDefinition }>;
    case "adventurer-neutral": return import("@dicebear/styles/adventurer-neutral.json") as Promise<{ default: DicebearDefinition }>;
    case "avataaars": return import("@dicebear/styles/avataaars.json") as Promise<{ default: DicebearDefinition }>;
    case "avataaars-neutral": return import("@dicebear/styles/avataaars-neutral.json") as Promise<{ default: DicebearDefinition }>;
    case "bears": return import("@dicebear/styles/bears.json") as Promise<{ default: DicebearDefinition }>;
    case "big-ears": return import("@dicebear/styles/big-ears.json") as Promise<{ default: DicebearDefinition }>;
    case "big-ears-neutral": return import("@dicebear/styles/big-ears-neutral.json") as Promise<{ default: DicebearDefinition }>;
    case "big-smile": return import("@dicebear/styles/big-smile.json") as Promise<{ default: DicebearDefinition }>;
    case "blobs": return import("@dicebear/styles/blobs.json") as Promise<{ default: DicebearDefinition }>;
    case "bottts": return import("@dicebear/styles/bottts.json") as Promise<{ default: DicebearDefinition }>;
    case "bottts-neutral": return import("@dicebear/styles/bottts-neutral.json") as Promise<{ default: DicebearDefinition }>;
    case "cameo": return import("@dicebear/styles/cameo.json") as Promise<{ default: DicebearDefinition }>;
    case "cats": return import("@dicebear/styles/cats.json") as Promise<{ default: DicebearDefinition }>;
    case "clay": return import("@dicebear/styles/clay.json") as Promise<{ default: DicebearDefinition }>;
    case "constellation": return import("@dicebear/styles/constellation.json") as Promise<{ default: DicebearDefinition }>;
    case "critters": return import("@dicebear/styles/critters.json") as Promise<{ default: DicebearDefinition }>;
    case "croodles": return import("@dicebear/styles/croodles.json") as Promise<{ default: DicebearDefinition }>;
    case "croodles-neutral": return import("@dicebear/styles/croodles-neutral.json") as Promise<{ default: DicebearDefinition }>;
    case "cutouts": return import("@dicebear/styles/cutouts.json") as Promise<{ default: DicebearDefinition }>;
    case "disco": return import("@dicebear/styles/disco.json") as Promise<{ default: DicebearDefinition }>;
    case "dogs": return import("@dicebear/styles/dogs.json") as Promise<{ default: DicebearDefinition }>;
    case "dylan": return import("@dicebear/styles/dylan.json") as Promise<{ default: DicebearDefinition }>;
    case "fun-emoji": return import("@dicebear/styles/fun-emoji.json") as Promise<{ default: DicebearDefinition }>;
    case "gaze": return import("@dicebear/styles/gaze.json") as Promise<{ default: DicebearDefinition }>;
    case "gaze-3d": return import("@dicebear/styles/gaze-3d.json") as Promise<{ default: DicebearDefinition }>;
    case "glass": return import("@dicebear/styles/glass.json") as Promise<{ default: DicebearDefinition }>;
    case "glyphs": return import("@dicebear/styles/glyphs.json") as Promise<{ default: DicebearDefinition }>;
    case "icons": return import("@dicebear/styles/icons.json") as Promise<{ default: DicebearDefinition }>;
    case "identicon": return import("@dicebear/styles/identicon.json") as Promise<{ default: DicebearDefinition }>;
    case "initial-face": return import("@dicebear/styles/initial-face.json") as Promise<{ default: DicebearDefinition }>;
    case "initials": return import("@dicebear/styles/initials.json") as Promise<{ default: DicebearDefinition }>;
    case "jonna": return import("@dicebear/styles/jonna.json") as Promise<{ default: DicebearDefinition }>;
    case "jonna-kids": return import("@dicebear/styles/jonna-kids.json") as Promise<{ default: DicebearDefinition }>;
    case "landscape": return import("@dicebear/styles/landscape.json") as Promise<{ default: DicebearDefinition }>;
    case "line-face": return import("@dicebear/styles/line-face.json") as Promise<{ default: DicebearDefinition }>;
    case "loops": return import("@dicebear/styles/loops.json") as Promise<{ default: DicebearDefinition }>;
    case "lorelei": return import("@dicebear/styles/lorelei.json") as Promise<{ default: DicebearDefinition }>;
    case "lorelei-neutral": return import("@dicebear/styles/lorelei-neutral.json") as Promise<{ default: DicebearDefinition }>;
    case "marbles": return import("@dicebear/styles/marbles.json") as Promise<{ default: DicebearDefinition }>;
    case "micah": return import("@dicebear/styles/micah.json") as Promise<{ default: DicebearDefinition }>;
    case "miniavs": return import("@dicebear/styles/miniavs.json") as Promise<{ default: DicebearDefinition }>;
    case "moods": return import("@dicebear/styles/moods.json") as Promise<{ default: DicebearDefinition }>;
    case "notionists": return import("@dicebear/styles/notionists.json") as Promise<{ default: DicebearDefinition }>;
    case "notionists-neutral": return import("@dicebear/styles/notionists-neutral.json") as Promise<{ default: DicebearDefinition }>;
    case "open-peeps": return import("@dicebear/styles/open-peeps.json") as Promise<{ default: DicebearDefinition }>;
    case "patchwork": return import("@dicebear/styles/patchwork.json") as Promise<{ default: DicebearDefinition }>;
    case "personas": return import("@dicebear/styles/personas.json") as Promise<{ default: DicebearDefinition }>;
    case "pixel-art": return import("@dicebear/styles/pixel-art.json") as Promise<{ default: DicebearDefinition }>;
    case "pixel-art-neutral": return import("@dicebear/styles/pixel-art-neutral.json") as Promise<{ default: DicebearDefinition }>;
    case "pixelbot": return import("@dicebear/styles/pixelbot.json") as Promise<{ default: DicebearDefinition }>;
    case "planets": return import("@dicebear/styles/planets.json") as Promise<{ default: DicebearDefinition }>;
    case "rings": return import("@dicebear/styles/rings.json") as Promise<{ default: DicebearDefinition }>;
    case "shadows": return import("@dicebear/styles/shadows.json") as Promise<{ default: DicebearDefinition }>;
    case "shape-face": return import("@dicebear/styles/shape-face.json") as Promise<{ default: DicebearDefinition }>;
    case "shape-grid": return import("@dicebear/styles/shape-grid.json") as Promise<{ default: DicebearDefinition }>;
    case "shapes": return import("@dicebear/styles/shapes.json") as Promise<{ default: DicebearDefinition }>;
    case "skyline": return import("@dicebear/styles/skyline.json") as Promise<{ default: DicebearDefinition }>;
    case "slice": return import("@dicebear/styles/slice.json") as Promise<{ default: DicebearDefinition }>;
    case "sprouts": return import("@dicebear/styles/sprouts.json") as Promise<{ default: DicebearDefinition }>;
    case "squircles": return import("@dicebear/styles/squircles.json") as Promise<{ default: DicebearDefinition }>;
    case "stack": return import("@dicebear/styles/stack.json") as Promise<{ default: DicebearDefinition }>;
    case "stripes": return import("@dicebear/styles/stripes.json") as Promise<{ default: DicebearDefinition }>;
    case "thumbs": return import("@dicebear/styles/thumbs.json") as Promise<{ default: DicebearDefinition }>;
    case "toon-head": return import("@dicebear/styles/toon-head.json") as Promise<{ default: DicebearDefinition }>;
    case "triangles": return import("@dicebear/styles/triangles.json") as Promise<{ default: DicebearDefinition }>;
    case "voxel-art": return import("@dicebear/styles/voxel-art.json") as Promise<{ default: DicebearDefinition }>;
    case "voxel-bot": return import("@dicebear/styles/voxel-bot.json") as Promise<{ default: DicebearDefinition }>;
    case "waves": return import("@dicebear/styles/waves.json") as Promise<{ default: DicebearDefinition }>;
    case "weave": return import("@dicebear/styles/weave.json") as Promise<{ default: DicebearDefinition }>;
    default:
      return Promise.reject(new Error(`Unknown DiceBear style: ${slug}`));
  }
}
