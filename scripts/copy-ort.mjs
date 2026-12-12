import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const source = join(root, "..", "node_modules", "onnxruntime-web", "dist");
const destination = join(root, "..", "public", "ort");
mkdirSync(destination, { recursive: true });

const files = [
  "ort-wasm-simd-threaded.wasm",
  "ort-wasm-simd-threaded.mjs",
  "ort-wasm-simd-threaded.asyncify.wasm",
  "ort-wasm-simd-threaded.asyncify.mjs",
];
for (const file of files) {
  copyFileSync(join(source, file), join(destination, file));
}
console.log(`Copied ${files.length} ONNX wasm files to public/ort`);
