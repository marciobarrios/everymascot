"use client";

import { useEffect, useRef, useState } from "react";
import { dicebearPreview, renderDicebearSvg } from "@/lib/dicebear";
import type { Item, Source } from "@/lib/types";

function LinkOnlyMark({ source }: { source: Source }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-4 text-center">
      <span className="text-[10px] uppercase tracking-[0.16em] text-muted">Link only</span>
      <span className="text-sm text-ink">No preview hosted here</span>
      <span className="text-xs text-muted">{source.name}</span>
    </div>
  );
}

function SpriteFace({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setVisible(true);
      },
      { rootMargin: "240px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      role="img"
      aria-label={alt}
      className="h-full w-full bg-center bg-no-repeat"
      style={
        visible
          ? { backgroundImage: `url("${src}")`, backgroundSize: "300% 300%" }
          : undefined
      }
    />
  );
}

function DicebearFace({
  slug,
  seed,
  animated,
  size,
}: {
  slug: string;
  seed: string;
  animated: boolean;
  size: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [svg, setSvg] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setVisible(true);
      },
      { rootMargin: "280px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    let cancel = false;
    setFailed(false);
    renderDicebearSvg({ slug, seed, size, accent: false, animated })
      .then((markup) => {
        if (!cancel) setSvg(markup);
      })
      .catch(() => {
        if (!cancel) setFailed(true);
      });
    return () => {
      cancel = true;
    };
  }, [visible, slug, seed, size, animated]);

  return (
    <div ref={ref} className="grid h-full w-full place-items-center">
      {svg ? (
        <div className="h-full w-full [&_svg]:h-full [&_svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />
      ) : failed ? (
        <span className="px-3 text-center text-xs text-muted">Preview unavailable</span>
      ) : (
        <div className="h-2/3 w-2/3 animate-pulse rounded-full bg-line" />
      )}
    </div>
  );
}

export function MascotVisual({ item, source, large = false }: { item: Item; source: Source; large?: boolean }) {
  if (source.directory_ok !== "embed") return <LinkOnlyMark source={source} />;

  const dicebear = dicebearPreview(item);
  if (dicebear) {
    return (
      <DicebearFace slug={dicebear.slug} seed={dicebear.seed} animated={item.animated} size={large ? 320 : 180} />
    );
  }

  if (item.source_id === "koboyo-page-mascot") {
    return <SpriteFace src={item.image_url} alt={item.name} />;
  }

  return <RemoteImage src={item.image_url} alt={item.name} />;
}

function RemoteImage({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <span className="px-3 text-center text-xs text-muted">Image did not load</span>;
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-full w-full object-contain p-3"
    />
  );
}
