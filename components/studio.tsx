"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Avatar from "boring-avatars";
import { BigHead, type AvatarProps } from "@bigheads/core";
import NiceAvatar, { genConfig } from "react-nice-avatar";
import { Mascot } from "page-mascot";
import { generatorById, items, sourceById } from "@/lib/data";
import { dicebearPreview, renderDicebearSvg } from "@/lib/dicebear";
import { hashString, pick } from "@/lib/hash";
import { attributionNeed, commercialLabel, sourceAttributionLabel } from "@/lib/licence";
import type { Generator, Item, Source } from "@/lib/types";
import { LicenceBadge } from "@/components/licence-badge";
import { useSlashFocus } from "@/components/use-slash";

const PADEL_COLORS = ["#1f7a4d", "#e6c229", "#d4652f", "#1c3d4e", "#f4f0e6"];
const FEATURED = [
  "lorelei",
  "notionists",
  "open-peeps",
  "avataaars",
  "micah",
  "adventurer",
  "pixel-art",
  "bottts",
  "thumbs",
  "big-smile",
  "personas",
  "miniavs",
  "jonna",
  "pixelbot",
  "cats",
  "bears",
  "dylan",
  "fun-emoji",
  "critters",
  "voxel-art",
];

const BORING_VARIANTS = ["marble", "beam", "pixel", "sunset", "ring", "bauhaus", "geometric", "abstract"] as const;

const dicebearItems = items.filter((item) => item.source_id === "dicebear" && dicebearPreview(item));
const bySlug = new Map(dicebearItems.map((item) => [dicebearPreview(item)!.slug, item]));
const featuredItems = FEATURED.map((slug) => bySlug.get(slug)).filter((item): item is Item => Boolean(item));
const featuredSlugs = new Set(featuredItems.map((item) => dicebearPreview(item)!.slug));
const moreItems = dicebearItems.filter((item) => {
  const slug = dicebearPreview(item)?.slug;
  return slug && !featuredSlugs.has(slug) && !item.tags.includes("abstract");
});
const abstractItems = dicebearItems.filter((item) => item.tags.includes("abstract"));
const koboyoItems = items
  .filter((item) => item.source_id === "koboyo-page-mascot")
  .slice()
  .sort((a, b) => a.id.localeCompare(b.id));

const LIVE = new Set([
  "koboyo-page-mascot",
  "dicebear",
  "boring-avatars",
  "big-heads",
  "react-nice-avatar",
  "kodama",
  "robohash",
]);

const linkOrder = ["open-mascot-studio", "blob-atelier"];

function bigHeadOptions(seed: string, accent: boolean): AvatarProps {
  const clothing = pick(seed, "clothing", ["shirt", "dressShirt", "vneck", "tankTop", "dress", "naked"] as const);
  return {
    skinTone: pick(seed, "skin", ["light", "yellow", "brown", "dark", "red", "black"] as const),
    eyes: pick(seed, "eyes", ["normal", "happy", "content", "squint", "simple", "wink", "leftTwitch", "dizzy", "heart"] as const),
    eyebrows: pick(seed, "brows", ["raised", "leftLowered", "serious", "angry", "concerned"] as const),
    mouth: pick(seed, "mouth", ["grin", "openSmile", "lips", "open", "serious", "sad", "tongue"] as const),
    hair: pick(seed, "hair", ["none", "short", "buzz", "bob", "pixie", "bun", "long", "afro", "balding"] as const),
    facialHair: pick(seed, "face", ["none", "none2", "none3", "stubble", "mediumBeard"] as const),
    clothing: accent && clothing === "naked" ? "shirt" : clothing,
    accessory: pick(seed, "accessory", ["none", "roundGlasses", "tinyGlasses", "shades"] as const),
    graphic: "none",
    hat: pick(seed, "hat", ["none", "none2", "none3", "none4", "none5", "beanie", "turban"] as const),
    body: pick(seed, "body", ["chest", "breasts"] as const),
    hairColor: pick(seed, "hairc", ["blonde", "orange", "black", "white", "brown", "blue", "pink"] as const),
    clothingColor: accent ? "green" : pick(seed, "clothc", ["white", "blue", "black", "green", "red"] as const),
    circleColor: "blue",
    lipColor: pick(seed, "lip", ["red", "purple", "pink", "turqoise", "green"] as const),
    hatColor: accent ? "green" : pick(seed, "hatc", ["white", "blue", "black", "green", "red"] as const),
    faceMaskColor: "white",
    mask: true,
    faceMask: false,
    lashes: hashString(`${seed}:lashes`) % 2 === 0,
  };
}

function Meta({ source, generator, runtime, seedNote }: { source: Source; generator?: Generator; runtime: string; seedNote: string }) {
  return (
    <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
      <div>
        <dt className="text-xs uppercase tracking-wide text-muted">Licence</dt>
        <dd>{generator?.licence ?? source.licence}</dd>
      </div>
      <div>
        <dt className="text-xs uppercase tracking-wide text-muted">Attribution</dt>
        <dd>{sourceAttributionLabel(source.attribution)}</dd>
      </div>
      <div>
        <dt className="text-xs uppercase tracking-wide text-muted">Where it runs</dt>
        <dd>{runtime}</dd>
      </div>
      <div>
        <dt className="text-xs uppercase tracking-wide text-muted">Output</dt>
        <dd>{generator?.output ?? "See the source"}</dd>
      </div>
      <div className="sm:col-span-2">
        <dt className="text-xs uppercase tracking-wide text-muted">Seed</dt>
        <dd>{seedNote}</dd>
      </div>
    </dl>
  );
}

function DiceTile({ item, seed, accent }: { item: Item; seed: string; accent: boolean }) {
  const preview = dicebearPreview(item);
  const slug = preview?.slug;
  const [svg, setSvg] = useState<string | null>(null);
  useEffect(() => {
    if (!slug) return;
    let cancel = false;
    setSvg(null);
    void renderDicebearSvg({
      slug,
      seed,
      size: 160,
      accent,
      animated: item.animated,
    }).then((markup) => {
      if (!cancel) setSvg(markup);
    });
    return () => {
      cancel = true;
    };
  }, [slug, seed, accent, item.animated]);
  if (!slug) return null;
  const source = sourceById.get(item.source_id);
  const need = source ? attributionNeed(item, source) : "none";
  return (
    <figure className="overflow-hidden rounded-2xl border border-line bg-elev">
      <div className="grid aspect-square place-items-center bg-plate">
        {svg ? (
          <div className="h-full w-full [&_svg]:h-full [&_svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />
        ) : (
          <div className="h-2/3 w-2/3 animate-pulse rounded-full bg-line" />
        )}
      </div>
      <figcaption className="flex items-start justify-between gap-2 px-2.5 py-2">
        <span className="min-w-0">
          <span className="block truncate text-xs">{item.name.replace(/^DiceBear /, "")}</span>
          <span className="block text-[10px] text-muted">{need === "required" ? "Credit the artist" : need === "notice" ? "Keep the notice" : "No credit"}</span>
        </span>
        <LicenceBadge licence={item.licence} />
      </figcaption>
    </figure>
  );
}

function HostedFace({ src, label }: { src: string; label: string }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  if (failed) {
    return <p className="grid aspect-square place-items-center rounded-2xl bg-plate px-3 text-center text-xs text-muted">{label} did not respond.</p>;
  }
  return (
    <img
      src={src}
      alt=""
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="aspect-square w-full rounded-2xl bg-plate object-contain"
    />
  );
}

export function Studio() {
  const inputRef = useRef<HTMLInputElement>(null);
  useSlashFocus(inputRef);
  const [seed, setSeed] = useState("Padelaso");
  const [debouncedSeed, setDebouncedSeed] = useState("Padelaso");
  const [accent, setAccent] = useState(false);
  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedSeed(seed), 280);
    return () => window.clearTimeout(timeout);
  }, [seed]);
  const [more, setMore] = useState(false);
  const [abstracts, setAbstracts] = useState(false);
  const [roboSet, setRoboSet] = useState("set6");
  const name = debouncedSeed.trim() || "Padelaso";

  const koboyo = useMemo(() => {
    if (koboyoItems.length === 0) return null;
    return koboyoItems[hashString(name) % koboyoItems.length];
  }, [name]);

  const dicebear = sourceById.get("dicebear");
  const diceGen = generatorById.get("dicebear");
  const boring = sourceById.get("boring-avatars");
  const boringGen = generatorById.get("boring-avatars");
  const heads = sourceById.get("big-heads");
  const headsGen = generatorById.get("big-heads");
  const nice = sourceById.get("react-nice-avatar");
  const niceGen = generatorById.get("react-nice-avatar");
  const kodama = sourceById.get("kodama");
  const kodamaGen = generatorById.get("kodama");
  const robo = sourceById.get("robohash");
  const roboGen = generatorById.get("robohash");
  const koboyoSource = sourceById.get("koboyo-page-mascot");
  const koboyoGen = generatorById.get("koboyo-page-mascot");

  const niceConfig = genConfig(name);
  const niceShown = accent
    ? { ...niceConfig, shirtStyle: "polo" as const, shirtColor: "#1f7a4d", bgColor: "#e7f3ec" }
    : niceConfig;
  const head = bigHeadOptions(name, accent);
  const kodamaUrl = `https://api.kodama.sh/${encodeURIComponent(name)}?size=240&shape=squircle&animations=blink,float`;
  const roboUrl = `https://robohash.org/${encodeURIComponent(name)}.png?set=${roboSet}&size=240x240`;

  const links = [
    ...linkOrder.map((id) => generatorById.get(id)).filter((row): row is Generator => Boolean(row)),
    ...[...generatorById.values()].filter((row) => !LIVE.has(row.source_id) && !linkOrder.includes(row.source_id)),
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 pb-20">
      <p className="text-xs uppercase tracking-[0.18em] text-accent">Studio</p>
      <h1 className="mt-2 max-w-xl font-serif text-4xl tracking-tight sm:text-5xl">An avatar for every username</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
        Type a player name. DiceBear, Boring Avatars, Big Heads and React Nice Avatar draw in the browser. Koboyo assigns
        one of its included characters. Kodama and RoboHash call their own hosts.
      </p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative block min-w-0 flex-1">
          <span className="sr-only">Username or seed</span>
          <input
            ref={inputRef}
            value={seed}
            onChange={(event) => setSeed(event.target.value)}
            placeholder="Username"
            className="w-full rounded-2xl border border-line bg-elev px-4 py-3 pr-14 text-base"
          />
          <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">/</kbd>
        </label>
        <label className="flex items-center gap-2 rounded-full border border-line bg-elev px-3 py-2 text-sm">
          <input type="checkbox" checked={accent} onChange={(event) => setAccent(event.target.checked)} />
          Padel accent
        </label>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-muted">
        The accent only changes colours a generator actually exposes: DiceBear background and clothing slots, Boring
        Avatars palettes, a green shirt on Big Heads, and a polo on React Nice Avatar. Koboyo, Kodama and RoboHash have
        no colour control in the recorded API.
      </p>

      {koboyo && koboyoSource && koboyo.extra_urls?.reactions_sheet ? (
        <section className="mt-8 grid gap-6 rounded-3xl border border-line bg-elev p-4 sm:grid-cols-[220px_1fr] sm:p-6">
          <div className="grid place-items-center rounded-2xl bg-plate">
            <Mascot
              directions={koboyo.image_url}
              reactions={koboyo.extra_urls.reactions_sheet}
              size={200}
              label={koboyo.name}
            />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-accent">Good for user avatars</p>
            <h2 className="mt-1 font-serif text-3xl">Koboyo page-mascot</h2>
            <p className="mt-2 text-sm leading-relaxed">
              {name} picks <span className="font-medium">{koboyo.name}</span>, one of {koboyoItems.length} included
              characters. Move the pointer and the head follows. Click it. To draw an original character, use the
              page-mascot skill.
            </p>
            <a
              href="https://koboyo.com/page-mascot"
              className="mt-4 inline-flex rounded-full bg-ink px-4 py-2 text-sm text-bg"
              target="_blank"
              rel="noreferrer"
            >
              Create your own on Koboyo
            </a>
            <Meta
              source={koboyoSource}
              generator={koboyoGen}
              runtime="npm component, sprite sheets from Koboyo. Runs in the browser after the sheets load."
              seedNote="The username picks one included character with a fixed hash. It is not an infinite generator. Drawing a new character is a separate skill."
            />
          </div>
        </section>
      ) : null}

      {dicebear && diceGen ? (
        <section className="mt-12">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-accent">Good for user avatars</p>
              <h2 className="font-serif text-3xl">DiceBear</h2>
            </div>
            <p className="max-w-sm text-xs leading-relaxed text-muted">
              Drawn with the npm library. The hosted API is free for non-commercial use only.
            </p>
          </div>
          <Meta
            source={dicebear}
            generator={diceGen}
            runtime="npm @dicebear/core and @dicebear/styles, in the browser. No hosted API call."
            seedNote="Same seed and style produce the same SVG. CC BY styles need an artist credit. CC0 and the artist-terms styles do not."
          />
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {featuredItems.map((item) => (
              <DiceTile key={item.id} item={item} seed={name} accent={accent} />
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="rounded-full border border-line px-3 py-1.5 text-sm" onClick={() => setMore((value) => !value)}>
              {more ? "Hide extra styles" : `More character styles (${moreItems.length})`}
            </button>
            <button type="button" className="rounded-full border border-line px-3 py-1.5 text-sm" onClick={() => setAbstracts((value) => !value)}>
              {abstracts ? "Hide abstract styles" : `Abstract styles (${abstractItems.length})`}
            </button>
          </div>
          {more ? (
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {moreItems.map((item) => (
                <DiceTile key={item.id} item={item} seed={name} accent={accent} />
              ))}
            </div>
          ) : null}
          {abstracts ? (
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {abstractItems.map((item) => (
                <DiceTile key={item.id} item={item} seed={name} accent={accent} />
              ))}
            </div>
          ) : null}
        </section>
      ) : null}

      {boring && boringGen ? (
        <section className="mt-12">
          <p className="text-xs uppercase tracking-[0.16em] text-accent">Good for user avatars</p>
          <h2 className="font-serif text-3xl">Boring Avatars</h2>
          <p className="mt-2 max-w-2xl text-sm text-muted">Geometric pictures, not characters. Useful when a player only needs a distinct mark.</p>
          <Meta
            source={boring}
            generator={boringGen}
            runtime="npm library, in the browser. The old hosted API was paused."
            seedNote="The name prop is the seed. The same name and palette always draw the same SVG."
          />
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {BORING_VARIANTS.map((variant) => (
              <figure key={variant} className="rounded-2xl border border-line bg-elev p-3">
                <div className="grid place-items-center">
                  <Avatar
                    name={name}
                    variant={variant}
                    square
                    size={140}
                    colors={accent ? PADEL_COLORS : undefined}
                  />
                </div>
                <figcaption className="mt-2 flex items-center justify-between text-xs">
                  <span>{variant}</span>
                  <LicenceBadge licence={boring.licence} />
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-12 grid gap-4 lg:grid-cols-2">
        {heads && headsGen ? (
          <article className="rounded-3xl border border-line bg-elev p-4">
            <p className="text-xs uppercase tracking-[0.16em] text-accent">Good for user avatars</p>
            <h2 className="font-serif text-3xl">Big Heads</h2>
            <div className="mt-4 grid place-items-center rounded-2xl bg-plate py-4 [&_svg]:h-48 [&_svg]:w-48">
              <BigHead {...head} />
            </div>
            <p className="mt-3 text-xs text-muted">Logo graphics shipped with the library are not assigned.</p>
            <Meta
              source={heads}
              generator={headsGen}
              runtime="npm @bigheads/core, in the browser."
              seedNote="Every option is chosen from the username with a fixed hash, so the same name repeats. The library’s own random helper is not used."
            />
          </article>
        ) : null}
        {nice && niceGen ? (
          <article className="rounded-3xl border border-line bg-elev p-4">
            <h2 className="font-serif text-3xl">React Nice Avatar</h2>
            <div className="mt-4 grid place-items-center rounded-2xl bg-plate py-6">
              <NiceAvatar style={{ width: 180, height: 180 }} shape="square" {...niceShown} />
            </div>
            <p className="mt-3 text-sm">Credit Micah Lanier for the artwork.</p>
            <Meta
              source={nice}
              generator={niceGen}
              runtime="npm library, in the browser."
              seedNote="genConfig(username) is deterministic. The art is CC BY, so this one needs a credit."
            />
          </article>
        ) : null}
        {kodama && kodamaGen ? (
          <article className="rounded-3xl border border-line bg-elev p-4">
            <h2 className="font-serif text-3xl">Kodama</h2>
            <HostedFace src={kodamaUrl} label="Kodama" />
            <Meta
              source={kodama}
              generator={kodamaGen}
              runtime="Hosted API at api.kodama.sh. Not offline."
              seedNote="The source notes call the faces deterministic. The same name requests the same URL."
            />
          </article>
        ) : null}
        {robo && roboGen ? (
          <article className="rounded-3xl border border-line bg-elev p-4">
            <h2 className="font-serif text-3xl">RoboHash</h2>
            <label className="mt-2 flex items-center gap-2 text-sm">
              Set
              <select value={roboSet} onChange={(event) => setRoboSet(event.target.value)} className="rounded-full border border-line bg-bg px-2 py-1">
                <option value="set6">set6 · CC0</option>
                <option value="set5">set5 · Pablo Stanley, free use</option>
                <option value="set4">set4 · CC BY 4.0 (David Revoy)</option>
                <option value="set1">set1 · CC BY 3.0/4.0</option>
                <option value="set2">set2 · CC BY 3.0</option>
                <option value="set3">set3 · CC BY 3.0</option>
              </select>
            </label>
            <div className="mt-3">
              <HostedFace src={roboUrl} label="RoboHash" />
            </div>
            <p className="mt-2 text-xs text-muted">{robo.licence}</p>
            <p className="mt-1 text-xs text-muted">Credit the set authors for sets 1–4. The host returned 502 when the research was checked.</p>
            <Meta
              source={robo}
              generator={roboGen}
              runtime="Hosted API at robohash.org. Not offline, and it was flaky."
              seedNote="The same text and set request the same image when the host is up."
            />
          </article>
        ) : null}
      </section>

      <section className="mt-12">
        <h2 className="font-serif text-3xl">Open these yourself</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          No live preview here: no URL API, the npm package was not the one named in the research, or the licence says to link rather than embed.
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {links.map((generator) => {
            const source = sourceById.get(generator.source_id);
            if (!source) return null;
            const featured = linkOrder.includes(generator.source_id);
            return (
              <article key={generator.source_id} className="rounded-2xl border border-line bg-elev p-4">
                {featured ? <p className="text-xs uppercase tracking-[0.16em] text-accent">Good for user avatars</p> : null}
                <h3 className="font-serif text-2xl">
                  <a href={source.url} className="underline-offset-2 hover:underline" target="_blank" rel="noreferrer">
                    {generator.name}
                  </a>
                </h3>
                <p className="mt-1 text-xs text-muted">
                  {commercialLabel(source.commercial)} · {source.attribution === true ? "Attribution required" : source.attribution === false ? "No attribution required" : `Attribution ${source.attribution}`}
                </p>
                <p className="mt-2 text-sm">{generator.licence}</p>
                <p className="mt-2 text-sm text-muted">{generator.output}</p>
                <p className="mt-2 text-sm leading-relaxed">{generator.how}</p>
                {(source.restrictions ?? []).slice(0, 2).map((restriction) => (
                  <p key={restriction} className="mt-2 text-xs text-muted">
                    {restriction}
                  </p>
                ))}
                {generator.open_source ? (
                  <a href={generator.open_source.split(" ")[0]} className="mt-3 inline-block text-sm text-accent" target="_blank" rel="noreferrer">
                    Source repository
                  </a>
                ) : null}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
