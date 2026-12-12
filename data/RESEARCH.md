# Free-to-use mascots: phase 1 research (12 Dec 2026)

Dataset for the mascot directory prototype (inspired by everyicon.dev): list mascots, filter by source, semantic search.

## Files
- `sources.json`: 45 sources (33 included, 9 restricted, 3 excluded). Fields: id, name, url, type, licence, commercial, attribution, restrictions, item_count_estimate, has_api, how_to_get_items, notes, plus `licence_source_url`, `verified` (yes/partial/no), `directory_ok` (embed | link-only | no), `status` (included/restricted/excluded), `padel_fit` (1-5, optional).
- `items.json`: 373 items from 15 sources. Fields: id, name, source_id, item_url, image_url, extra_urls, tags, description (one sentence, for embeddings), format, animated, licence, notes, is_pack, image_verified.
- `generators.json`: 17 generators, with how to integrate each one (API, URL params, iframe, npm, open-source repo).
- `raw/`: working files (Fluent tree, URL status checks, build script `build_items.py`).

## Methodology
- I read each licence on the source's own page, repo LICENSE or README wherever possible. `verified` says how sure that is.
- Items only use URLs I actually fetched. Every `image_url` returned HTTP 200 with curl on 12 Dec 2026, apart from the not-animated Noto emoji, which I dropped. Nothing was invented.
- Emoji sets (Fluent 3D, Noto animated, Twemoji, OpenMoji) were limited to about 85 mascot-like concepts: animals, creatures, robots, faces with personality, and sports objects (tennis, badminton, ping pong, trophy).
- Kenney and itch.io entries are packs (`is_pack: true`) with a preview image, not single characters.
- DiceBear items use the seed "padelaso". Its abstract styles are tagged `abstract` so the UI can hide them from "mascots".

## Caveats
1. **Free to use is not the same as able to be your trademark.** CC0 and MIT items (Kenney, Open Peeps, Fluent, Koboyo's 53) can be used commercially, but anyone else can use the same character too, so you can't own it. For Padelaso's brand mascot, generate an original character (Koboyo skill, Open Mascot Studio, Blob Atelier, AI generators with ownership terms) or heavily modify a CC0 base.
2. **These licences forbid trademark or logo use:** Pixabay, Freepik/Magnific (unless the work is transformed), Storyset, the Android robot (no trademark filings), the Octocat (no product use), and Picrew (never the main image).
3. **These licences forbid compiling into a similar or competing service:** unDraw, Blush, Multiavatar and LottieFiles. A mascot directory may count, so treat them as `directory_ok: link-only`: link out, don't mirror or hotlink.
4. **Attribution is required** for CC BY 4.0 (Twemoji, Noto animated, Go gopher, Rive, 14 DiceBear styles, react-nice-avatar art), CC BY 3.0 (Android), Tux, and Freepik/Storyset free. **ShareAlike** applies to OpenMoji (CC BY-SA 4.0), so it's a poor fit for a proprietary mascot.
5. **The DiceBear hosted API is free for non-commercial use only.** Self-host or use the npm library in production.
6. **Open-source project mascots** (Ferris, Gopher, Tux, Android) are licensed, but they are strongly tied to their projects, so they're for reference only, not for Padelaso.
7. **AI generators:** Recraft's free plan isn't licensed for commercial use, so it's excluded. Ideogram, fimg and MascotLab allow commercial use but don't guarantee uniqueness or trademark clearance.

## Not verified / gaps
- Storyset terms (site returned 502; taken from search excerpts), the KayKit licence, the Noto animated licence (only via google/fonts GitHub issues), the Irasutoya FAQ, and the Multiavatar and Boring Avatars hosted APIs.
- At check time robohash.org returned 502, notion-avatar.app returned 402, and avataaars.com failed to load. Poly Pizza and Pixabay returned bot checks; Pixabay was read via webFetch instead.
- No individual Rive files or Quaternius/KayKit items were harvested, and OpenGameArt and itch.io only have a few verified samples.

## Padelaso candidates (best fit for a padel/sports mascot)
1. **Koboyo page-mascot** (MIT). Use the skill to draw an original chibi character, e.g. a padel player or an animal with a racket, in any of its 6 styles. Interactive, follows the cursor. https://koboyo.com/page-mascot
2. **Open Mascot Studio** (MIT). Original blob mascot with 15 expressions and motions, React Native runtime, so it fits the app natively. https://open-mascot-studio.web.app/
3. **Blob Atelier** (MIT). Plush 3D animals (bunny, cat, dog, frog, bear...) with accessories such as sunglasses; exports SVG/PNG/GIF. https://victoriawu-77.github.io/blob-atelier/
4. **Fluent Emoji 3D** (MIT). Glossy 3D animals plus Tennis, Badminton and Trophy as props for a quick moodboard or a v0 mascot. https://github.com/microsoft/fluentui-emoji
5. **Kenney Mini Characters / Cube Pets / Sports Pack** (CC0). Animated chibi 3D bases to modify. https://kenney.nl/assets/mini-characters, https://kenney.nl/assets/cube-pets, https://kenney.nl/assets/sports-pack
