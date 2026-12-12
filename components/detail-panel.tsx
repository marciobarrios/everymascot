"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { dicebearPreview, renderDicebearSvg } from "@/lib/dicebear";
import { attributionLabel, attributionNeed, commercialLabel } from "@/lib/licence";
import type { Item, Source } from "@/lib/types";
import { LicenceBadge } from "@/components/licence-badge";
import { MascotVisual } from "@/components/mascot-visual";

export function DetailPanel({
  item,
  source,
  onClose,
}: {
  item: Item;
  source: Source;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const need = attributionNeed(item, source);
  const embed = source.directory_ok === "embed";
  const dicebear = dicebearPreview(item);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      previous?.focus?.();
    };
  }, [item.id]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key !== "Tab") return;
    const root = dialogRef.current;
    if (!root) return;
    const nodes = [...root.querySelectorAll<HTMLElement>("a,button,input,select,textarea")].filter(
      (node) => !node.hasAttribute("disabled"),
    );
    if (nodes.length === 0) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  async function downloadSvg() {
    if (!dicebear) return;
    const svg = await renderDicebearSvg({
      slug: dicebear.slug,
      seed: dicebear.seed,
      size: 512,
      accent: false,
      animated: item.animated,
    });
    const blob = new Blob([svg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${item.id}.svg`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  const restrictions = source.restrictions ?? [];

  return (
    <div className="fixed inset-0 z-40 flex justify-end" onKeyDown={onKeyDown}>
      <button type="button" className="absolute inset-0 bg-ink/30" aria-label="Close details" onClick={onClose} />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-title"
        className="relative flex h-full w-full flex-col border-l border-line bg-elev shadow-2xl sm:max-w-md"
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <p className="text-xs uppercase tracking-[0.16em] text-muted">Details</p>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="rounded-full border border-line px-3 py-1 text-sm"
          >
            Close
          </button>
        </div>
        <div className="overflow-y-auto px-4 py-4">
          <div className="aspect-square overflow-hidden rounded-2xl bg-plate">
            <MascotVisual item={item} source={source} large />
          </div>
          <h2 id="detail-title" className="mt-4 font-serif text-3xl leading-tight">
            {item.name}
          </h2>
          <a href={source.url} className="mt-1 inline-block text-sm text-accent" target="_blank" rel="noreferrer">
            {source.name}
          </a>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <LicenceBadge licence={item.licence} />
            {item.animated ? (
              <span className="rounded-full bg-[#f6ebe1] px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-clay dark:bg-[#3a2a20]">
                Animated
              </span>
            ) : null}
            {item.is_pack ? (
              <span className="rounded-full bg-plate px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted">
                Pack
              </span>
            ) : null}
          </div>
          <p className="mt-4 text-sm leading-relaxed">{item.description}</p>

          <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-3 gap-y-2 text-sm">
            <dt className="text-muted">Item licence</dt>
            <dd>{item.licence}</dd>
            <dt className="text-muted">Source licence</dt>
            <dd>{source.licence}</dd>
            <dt className="text-muted">Attribution</dt>
            <dd>{attributionLabel(need)}</dd>
            <dt className="text-muted">Commercial</dt>
            <dd>{commercialLabel(source.commercial)}</dd>
            <dt className="text-muted">Format</dt>
            <dd>{item.format}</dd>
            <dt className="text-muted">Directory</dt>
            <dd>{source.directory_ok}</dd>
            <dt className="text-muted">Licence check</dt>
            <dd>{source.verified}</dd>
          </dl>

          <h3 className="mt-6 text-xs uppercase tracking-[0.16em] text-muted">Restrictions</h3>
          {restrictions.length > 0 ? (
            <ul className="mt-2 list-disc space-y-1 pl-4 text-sm">
              {restrictions.map((restriction) => (
                <li key={restriction}>{restriction}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-muted">No extra restrictions recorded for this source.</p>
          )}

          {item.notes ? (
            <>
              <h3 className="mt-6 text-xs uppercase tracking-[0.16em] text-muted">Notes</h3>
              <p className="mt-2 text-sm leading-relaxed">{item.notes}</p>
            </>
          ) : null}
          {source.notes ? <p className="mt-2 text-sm leading-relaxed text-muted">{source.notes}</p> : null}

          {item.tags.length > 0 ? (
            <ul className="mt-4 flex flex-wrap gap-1.5">
              {item.tags.map((tag) => (
                <li key={tag} className="rounded-full bg-plate px-2 py-0.5 text-xs text-muted">
                  {tag}
                </li>
              ))}
            </ul>
          ) : null}

          <div className="mt-6 flex flex-wrap gap-2">
            <a
              href={item.item_url}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-ink px-3 py-1.5 text-sm text-bg"
            >
              Open source page
            </a>
            {dicebear ? (
              <button type="button" onClick={() => void downloadSvg()} className="rounded-full border border-line px-3 py-1.5 text-sm">
                Download SVG
              </button>
            ) : null}
            {embed && !dicebear ? (
              <a
                href={item.image_url}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-line px-3 py-1.5 text-sm"
              >
                Open image file
              </a>
            ) : null}
            {source.licence_source_url ? (
              <a
                href={source.licence_source_url}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-line px-3 py-1.5 text-sm"
              >
                Licence text
              </a>
            ) : null}
          </div>
          {item.extra_urls ? (
            <ul className="mt-3 space-y-1 text-sm">
              {Object.entries(item.extra_urls).map(([key, url]) => (
                <li key={key}>
                  <a href={url} className="text-accent" target="_blank" rel="noreferrer">
                    {key.replaceAll("_", " ")}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}

          <p className="mt-8 text-xs leading-relaxed text-muted">
            Free to use is not the same as trademarkable. A CC0 or MIT character can be used commercially, and so can
            anyone else’s copy of it.
          </p>
        </div>
      </div>
    </div>
  );
}
