const MODEL = "Xenova/all-MiniLM-L6-v2";

type Extractor = (
  text: string,
  options: { pooling: "mean"; normalize: true },
) => Promise<{ data: Float32Array }>;

export type SemanticState = "loading" | "ready" | "error";

let loading: Promise<Extractor | null> | null = null;
const listeners = new Set<(state: SemanticState, progress: number | null) => void>();

function emit(state: SemanticState, progress: number | null) {
  listeners.forEach((listener) => listener(state, progress));
}

export function subscribeSemantic(listener: (state: SemanticState, progress: number | null) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function loadSemantic(): Promise<Extractor | null> {
  if (!loading) {
    emit("loading", null);
    loading = (async () => {
      try {
        const { env, pipeline } = await import("@huggingface/transformers");
        env.allowLocalModels = false;
        env.useBrowserCache = true;
        const wasm = env.backends?.onnx?.wasm;
        if (wasm) {
          wasm.wasmPaths = "/ort/";
          wasm.numThreads = 1;
        }
        const extractor = await pipeline("feature-extraction", MODEL, {
          dtype: "q8",
          device: "wasm",
          progress_callback: (update: { status?: string; progress?: number }) => {
            if (update.status === "progress" && typeof update.progress === "number") {
              emit("loading", update.progress);
            }
          },
        });
        emit("ready", 100);
        return extractor as unknown as Extractor;
      } catch (error) {
        console.error("Semantic model failed to load", error);
        emit("error", null);
        return null;
      }
    })();
  }
  return loading;
}

export async function embedQuery(text: string): Promise<Float32Array | null> {
  const extractor = await loadSemantic();
  if (!extractor) return null;
  const output = await extractor(text, { pooling: "mean", normalize: true });
  return output.data;
}

export async function loadEmbeddingTable(): Promise<Map<string, Float32Array>> {
  const [buffer, meta] = await Promise.all([
    fetch("/embeddings.bin").then((response) => {
      if (!response.ok) throw new Error("embeddings.bin missing");
      return response.arrayBuffer();
    }),
    fetch("/embeddings.meta.json").then((response) => {
      if (!response.ok) throw new Error("embeddings.meta.json missing");
      return response.json() as Promise<{ dim: number; ids: string[] }>;
    }),
  ]);
  const view = new DataView(buffer);
  const map = new Map<string, Float32Array>();
  meta.ids.forEach((id, index) => {
    const vector = new Float32Array(meta.dim);
    for (let offset = 0; offset < meta.dim; offset += 1) {
      vector[offset] = view.getFloat32((index * meta.dim + offset) * 4, true);
    }
    map.set(id, vector);
  });
  return map;
}
