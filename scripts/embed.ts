import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { env, pipeline } from "@huggingface/transformers";
import { documentText } from "../lib/document-text";
import type { Item, Source } from "../lib/types";

const MODEL = "Xenova/all-MiniLM-L6-v2";
const binPath = "public/embeddings.bin";
const metaPath = "public/embeddings.meta.json";
const force = process.argv.includes("--force");
const ifMissing = process.argv.includes("--if-missing");

if (!force && ifMissing && existsSync(binPath) && existsSync(metaPath)) {
  console.log("Embeddings already present.");
  process.exit(0);
}

async function main() {
env.cacheDir = ".cache/hf";

const items = JSON.parse(readFileSync("data/items.json", "utf8")) as Item[];
const sources = JSON.parse(readFileSync("data/sources.json", "utf8")) as Source[];
const names = new Map(sources.map((source) => [source.id, source.name]));
const texts = items.map((item) => documentText(item, names.get(item.source_id) ?? item.source_id));

const extractor = await pipeline("feature-extraction", MODEL, { dtype: "q8" });
const probe = await extractor("hello", { pooling: "mean", normalize: true });
const dim = probe.dims?.at(-1) ?? probe.data.length;
if (dim !== 384) {
  throw new Error(`Expected 384 dimensions, got ${dim}`);
}

const all = new Float32Array(items.length * dim);
const batchSize = 24;
for (let start = 0; start < texts.length; start += batchSize) {
  const slice = texts.slice(start, start + batchSize);
  const output = await extractor(slice, { pooling: "mean", normalize: true });
  const data = output.data instanceof Float32Array ? output.data : Float32Array.from(output.data as ArrayLike<number>);
  if (data.length !== slice.length * dim) {
    throw new Error(`Bad tensor at ${start}: ${output.dims?.join("x")} data ${data.length}`);
  }
  all.set(data, start * dim);
  console.log(`${Math.min(start + batchSize, texts.length)}/${texts.length}`);
}

const view = new DataView(new ArrayBuffer(all.byteLength));
for (let index = 0; index < all.length; index += 1) view.setFloat32(index * 4, all[index], true);
mkdirSync("public", { recursive: true });
writeFileSync(binPath, Buffer.from(view.buffer));
writeFileSync(
  metaPath,
  JSON.stringify({
    model: MODEL,
    dtype: "q8",
    pooling: "mean",
    normalize: true,
    dim,
    ids: items.map((item) => item.id),
  }),
);
console.log(`Wrote ${binPath} (${view.byteLength} bytes) and ${metaPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
