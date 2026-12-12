# Cast

A static directory of free avatars and mascots, with a studio that draws a picture from a username. The catalog is the attached research set only: 373 items, 45 sources, 17 generators. Nothing in the grid was invented.

## Run

```bash
npm install
npm run dev
```

The first run builds sentence embeddings (about a minute, needs a network fetch of `Xenova/all-MiniLM-L6-v2`) and copies the ONNX wasm runtime into `public/ort`. After that:

```bash
npm run build
npm start
```

`npm start` serves the static export in `out/`.

Open `/` for the directory, `/generators` for the studio, `/sources` for licences. Press `/` to focus search or the username field.

Semantic search runs in the browser. While the model loads, results are keyword matches and then re-rank. The model is cached after the first download.

## Licences

Each card keeps the licence recorded for that item. Link-only sources are not hotlinked. DiceBear pictures are drawn with the npm library, because the hosted API is non-commercial only. See `data/RESEARCH.md` for how the set was checked.
