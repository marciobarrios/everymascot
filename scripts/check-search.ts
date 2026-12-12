import { readFileSync } from "node:fs";
import { env, pipeline } from "@huggingface/transformers";
import { defaultFilters, filterItems } from "../lib/filter";
import { scoreItems } from "../lib/rank";
import type { Item, Source } from "../lib/types";

async function main() {
env.cacheDir = ".cache/hf";

const items = JSON.parse(readFileSync("data/items.json", "utf8")) as Item[];
const sources = JSON.parse(readFileSync("data/sources.json", "utf8")) as Source[];
const sourceById = new Map(sources.map((source) => [source.id, source]));
const sourceName = (id: string) => sourceById.get(id)?.name ?? id;

const meta = JSON.parse(readFileSync("public/embeddings.meta.json", "utf8")) as { dim: number; ids: string[] };
const buffer = readFileSync("public/embeddings.bin");
const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
const vectors = new Map<string, Float32Array>();
meta.ids.forEach((id, index) => {
  const vector = new Float32Array(meta.dim);
  for (let offset = 0; offset < meta.dim; offset += 1) {
    vector[offset] = view.getFloat32((index * meta.dim + offset) * 4, true);
  }
  vectors.set(id, vector);
});

const diceOnly = filterItems(items, sourceById, { ...defaultFilters, sources: ["dicebear"], hideAbstract: false });
const diceVisible = filterItems(items, sourceById, { ...defaultFilters, sources: ["dicebear"], hideAbstract: true });
const linkOnly = filterItems(items, sourceById, { ...defaultFilters, sources: ["lottiefiles-free"], hideAbstract: false });
if (diceOnly.length !== 69) throw new Error(`DiceBear count ${diceOnly.length}`);
if (diceVisible.length !== 46) throw new Error(`Non-abstract DiceBear count ${diceVisible.length}`);
if (linkOnly.length !== 5) throw new Error(`Lottie count ${linkOnly.length}`);
console.log("Source filter counts ok.");

const extractor = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", { dtype: "q8" });

async function top(query: string, limit = 8) {
  const output = await extractor(query, { pooling: "mean", normalize: true });
  const vector = output.data instanceof Float32Array ? output.data : Float32Array.from(output.data as ArrayLike<number>);
  const scored = scoreItems(items, sourceName, query, vectors, vector);
  const ranked = scored.map((row) => row.item);
  console.log(`\n# ${query} (${ranked.length})`);
  scored.slice(0, limit).forEach((row, index) => {
    console.log(
      `${index + 1}. ${row.score.toFixed(3)} kw=${row.keyword.toFixed(2)} cos=${row.cosine.toFixed(2)} ${row.item.name}`,
    );
  });
  if (scored.length > limit) {
    const index = Math.min(20, scored.length - 1);
    const mid = scored[index];
    console.log(`… ${index + 1}. ${mid.score.toFixed(3)} cos=${mid.cosine.toFixed(2)} ${mid.item.name}`);
  }
  return ranked;
}

const exact = await top("Kenney Mini Characters");
if (exact[0]?.name !== "Kenney Mini Characters") {
  throw new Error(`Exact name missed: ${exact[0]?.name}`);
}

const animals = await top("cute sporty animal");
const animalHits = animals.slice(0, 8).filter((item) => item.tags.includes("animal")).length;
if (animalHits < 5) throw new Error(`cute sporty animal: only ${animalHits} animals in the top 8`);

const robots = await top("3D glossy robot");
const robotHit = robots.slice(0, 3).some((item) => item.tags.includes("robot") && item.tags.includes("3d") && item.tags.includes("glossy"));
if (!robotHit) throw new Error("3D glossy robot did not surface a 3d glossy robot in the top 3");

const pixels = await top("pixel character for a game");
const pixelHits = pixels.slice(0, 5).filter((item) => item.tags.includes("pixel")).length;
if (pixelHits < 3) throw new Error(`pixel query: only ${pixelHits} pixel items in the top 5`);

console.log("\nSearch checks passed.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
