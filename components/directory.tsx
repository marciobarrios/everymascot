"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { items, sourceById, sourceName, sources } from "@/lib/data";
import { defaultFilters, filterItems, STYLE_TAGS, type Filters } from "@/lib/filter";
import { rankItems } from "@/lib/rank";
import { embedQuery, loadEmbeddingTable, loadSemantic, subscribeSemantic, type SemanticState } from "@/lib/semantic";
import { cn } from "@/lib/cn";
import type { Item } from "@/lib/types";
import { DetailPanel } from "@/components/detail-panel";
import { LicenceBadge } from "@/components/licence-badge";
import { MascotVisual } from "@/components/mascot-visual";
import { useSlashFocus } from "@/components/use-slash";

const catalogSources = sources.filter((source) => items.some((item) => item.source_id === source.id));

function Chip({
  pressed,
  onClick,
  children,
}: {
  pressed?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1.5 text-sm",
        pressed ? "border-ink bg-ink text-bg" : "border-line bg-elev text-ink",
      )}
    >
      {children}
    </button>
  );
}

function Popover({
  label,
  active,
  children,
}: {
  label: string;
  active?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "rounded-full border px-3 py-1.5 text-sm",
          active || open ? "border-ink bg-elev" : "border-line bg-elev text-ink",
        )}
      >
        {label}
      </button>
      {open ? (
        <div className="absolute left-0 top-full z-30 mt-1 max-h-80 w-72 overflow-auto rounded-2xl border border-line bg-elev p-2 shadow-xl">
          {children}
        </div>
      ) : null}
    </div>
  );
}

function toggle(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((entry) => entry !== value) : [...list, value];
}

export function Directory() {
  const searchRef = useRef<HTMLInputElement>(null);
  useSlashFocus(searchRef);
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [semantic, setSemantic] = useState<SemanticState>("loading");
  const [progress, setProgress] = useState<number | null>(null);
  const [vectors, setVectors] = useState<Map<string, Float32Array> | null>(null);
  const [vectorState, setVectorState] = useState<"loading" | "ready" | "error">("loading");
  const [queryVector, setQueryVector] = useState<Float32Array | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setQuery(params.get("q") ?? "");
    setOpenId(params.get("m"));
    if (params.get("fit") === "1") setFilters((current) => ({ ...current, goodForAvatars: true }));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (openId) params.set("m", openId);
    if (filters.goodForAvatars) params.set("fit", "1");
    const next = params.toString();
    const url = next ? `${window.location.pathname}?${next}` : window.location.pathname;
    window.history.replaceState(null, "", url);
  }, [query, openId, filters.goodForAvatars, ready]);

  useEffect(() => subscribeSemantic((state, value) => {
    setSemantic(state);
    setProgress(value);
  }), []);

  useEffect(() => {
    const timeout = window.setTimeout(() => void loadSemantic(), 300);
    void loadEmbeddingTable()
      .then((table) => {
        setVectors(table);
        setVectorState("ready");
      })
      .catch(() => {
        setVectors(null);
        setVectorState("error");
      });
    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    setQueryVector(null);
    const trimmed = query.trim();
    if (!trimmed || semantic !== "ready") return;
    let cancel = false;
    void embedQuery(trimmed).then((vector) => {
      if (!cancel) setQueryVector(vector);
    });
    return () => {
      cancel = true;
    };
  }, [query, semantic]);

  const licences = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) counts.set(item.licence, (counts.get(item.licence) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, []);

  const formats = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) counts.set(item.format, (counts.get(item.format) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, []);

  const filtered = useMemo(() => filterItems(items, sourceById, filters), [filters]);
  const visible = useMemo(
    () => rankItems(filtered, sourceName, query, vectors, queryVector),
    [filtered, query, vectors, queryVector],
  );
  const openItem = items.find((item) => item.id === openId) ?? null;
  const openSource = openItem ? sourceById.get(openItem.source_id) : undefined;

  const searching = query.trim().length > 0;
  const mode = !searching
    ? "Catalog order"
    : semantic === "ready" && queryVector && vectors
      ? "Semantic search, blended with keywords"
      : semantic === "error" || vectorState === "error"
        ? "Keyword search. The semantic model is unavailable."
        : semantic === "ready"
          ? "Keyword matches. Refining with semantic search."
          : progress != null
            ? `Keyword matches. Semantic model ${Math.round(progress)}%`
            : "Keyword matches. Semantic model is loading.";

  const filtersDirty =
    filters.sources.length > 0 ||
    filters.licences.length > 0 ||
    filters.formats.length > 0 ||
    filters.tags.length > 0 ||
    filters.commercialOnly ||
    filters.attribution !== "any" ||
    filters.animated !== "any" ||
    !filters.hideAbstract ||
    filters.goodForAvatars;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-4xl tracking-tight">Directory</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            {items.length} verified characters and avatar styles. Search in your own words, then filter by source and licence.
          </p>
        </div>
        <Link href="/generators" className="text-sm text-accent">
          Draw one from a username
        </Link>
      </div>

      <label className="relative mt-6 block">
        <span className="sr-only">Search avatars</span>
        <input
          ref={searchRef}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Try “cute sporty animal”"
          className="w-full rounded-2xl border border-line bg-elev px-4 py-3 pr-16 text-base"
        />
        <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">/</kbd>
      </label>
      <p className="mt-2 text-sm text-muted" aria-live="polite">
        {visible.length} shown. {mode}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        <Popover label={filters.sources.length ? `Source · ${filters.sources.length}` : "Source"} active={filters.sources.length > 0}>
          {catalogSources.map((source) => {
            const count = items.filter((item) => item.source_id === source.id).length;
            return (
              <label key={source.id} className="flex cursor-pointer items-start gap-2 rounded-xl px-2 py-1.5 text-sm hover:bg-plate">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={filters.sources.includes(source.id)}
                  onChange={() => setFilters((current) => ({ ...current, sources: toggle(current.sources, source.id) }))}
                />
                <span>
                  {source.name}
                  <span className="ml-1 text-muted">{count}</span>
                </span>
              </label>
            );
          })}
        </Popover>
        <Popover label={filters.licences.length ? `Licence · ${filters.licences.length}` : "Licence"} active={filters.licences.length > 0}>
          {licences.map(([licence, count]) => (
            <label key={licence} className="flex cursor-pointer items-start gap-2 rounded-xl px-2 py-1.5 text-sm hover:bg-plate">
              <input
                type="checkbox"
                className="mt-1"
                checked={filters.licences.includes(licence)}
                onChange={() => setFilters((current) => ({ ...current, licences: toggle(current.licences, licence) }))}
              />
              <span>
                {licence}
                <span className="ml-1 text-muted">{count}</span>
              </span>
            </label>
          ))}
        </Popover>
        <Chip
          pressed={filters.commercialOnly}
          onClick={() => setFilters((current) => ({ ...current, commercialOnly: !current.commercialOnly }))}
        >
          Commercial use OK
        </Chip>
        <label className="flex items-center gap-2 rounded-full border border-line bg-elev px-3 py-1.5 text-sm">
          <span className="text-muted">Attribution</span>
          <select
            value={filters.attribution}
            onChange={(event) =>
              setFilters((current) => ({ ...current, attribution: event.target.value as Filters["attribution"] }))
            }
            className="bg-transparent"
            aria-label="Attribution required"
          >
            <option value="any">Any</option>
            <option value="required">Required</option>
            <option value="not">Not required</option>
          </select>
        </label>
        <Popover label={filters.formats.length ? `Format · ${filters.formats.length}` : "Format"} active={filters.formats.length > 0}>
          {formats.map(([format, count]) => (
            <label key={format} className="flex cursor-pointer items-start gap-2 rounded-xl px-2 py-1.5 text-sm hover:bg-plate">
              <input
                type="checkbox"
                className="mt-1"
                checked={filters.formats.includes(format)}
                onChange={() => setFilters((current) => ({ ...current, formats: toggle(current.formats, format) }))}
              />
              <span>
                {format}
                <span className="ml-1 text-muted">{count}</span>
              </span>
            </label>
          ))}
        </Popover>
        <label className="flex items-center gap-2 rounded-full border border-line bg-elev px-3 py-1.5 text-sm">
          <span className="text-muted">Motion</span>
          <select
            value={filters.animated}
            onChange={(event) =>
              setFilters((current) => ({ ...current, animated: event.target.value as Filters["animated"] }))
            }
            className="bg-transparent"
            aria-label="Animated"
          >
            <option value="any">Any</option>
            <option value="yes">Animated</option>
            <option value="no">Still</option>
          </select>
        </label>
        <Popover label={filters.tags.length ? `Style · ${filters.tags.length}` : "Style"} active={filters.tags.length > 0}>
          <p className="px-2 pb-1 text-xs text-muted">Every selected tag must match.</p>
          {STYLE_TAGS.map((tag) => (
            <label key={tag} className="flex cursor-pointer items-center gap-2 rounded-xl px-2 py-1.5 text-sm hover:bg-plate">
              <input
                type="checkbox"
                checked={filters.tags.includes(tag)}
                onChange={() => setFilters((current) => ({ ...current, tags: toggle(current.tags, tag) }))}
              />
              {tag}
            </label>
          ))}
        </Popover>
        <Chip
          pressed={!filters.hideAbstract}
          onClick={() => setFilters((current) => ({ ...current, hideAbstract: !current.hideAbstract }))}
        >
          {filters.hideAbstract ? "Abstract hidden" : "Showing abstract"}
        </Chip>
        <Chip
          pressed={filters.goodForAvatars}
          onClick={() => setFilters((current) => ({ ...current, goodForAvatars: !current.goodForAvatars }))}
        >
          Good for user avatars
        </Chip>
        {filtersDirty ? (
          <button type="button" className="px-2 text-sm text-muted underline" onClick={() => setFilters(defaultFilters)}>
            Reset
          </button>
        ) : null}
      </div>

      {filters.goodForAvatars ? (
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted">
          DiceBear character styles, Koboyo’s included set, Fluent 3D animals, and Kenney Mini Characters. They allow
          commercial use. DiceBear’s CC BY styles need an artist credit; the others need no credit, or only the MIT
          notice kept with the files. Boring Avatars, Big Heads and Open Mascot Studio have no stills in this catalog.
          They are in the studio.
        </p>
      ) : null}

      {visible.length === 0 ? (
        <p className="mt-16 text-center text-sm text-muted">Nothing matches. Clear a filter, or try a broader description.</p>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {visible.map((item) => (
            <li key={item.id}>
              <CatalogCard item={item} selected={item.id === openId} onOpen={() => setOpenId(item.id)} />
            </li>
          ))}
        </ul>
      )}

      {openItem && openSource ? <DetailPanel item={openItem} source={openSource} onClose={() => setOpenId(null)} /> : null}
    </div>
  );
}

function CatalogCard({ item, selected, onOpen }: { item: Item; selected: boolean; onOpen: () => void }) {
  const source = sourceById.get(item.source_id);
  if (!source) return null;
  return (
    <button
      type="button"
      onClick={onOpen}
      className={cn(
        "flex h-full w-full flex-col overflow-hidden rounded-2xl border bg-elev text-left",
        selected ? "border-accent" : "border-line hover:border-ink/30",
      )}
    >
      <div className="relative aspect-square bg-plate">
        <MascotVisual item={item} source={source} />
        {item.animated ? (
          <span className="absolute left-2 top-2 rounded-full bg-elev/90 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-clay">
            Animated
          </span>
        ) : null}
      </div>
      <div className="flex items-start justify-between gap-2 px-3 py-2.5">
        <span className="min-w-0">
          <span className="block truncate text-sm">{item.name}</span>
          <span className="block truncate text-xs text-muted" title={source.name}>
            {source.name}
          </span>
        </span>
        <LicenceBadge licence={item.licence} />
      </div>
    </button>
  );
}
