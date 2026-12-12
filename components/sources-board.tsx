import { items, sources } from "@/lib/data";
import { commercialLabel, sourceAttributionLabel } from "@/lib/licence";
import type { Source, SourceStatus } from "@/lib/types";

const groups: { status: SourceStatus; title: string; copy: string }[] = [
  {
    status: "included",
    title: "Included",
    copy: "A directory may list these. Embed means the image can be shown. Link-only means the licence forbids mirroring or a competing collection, so the catalog links out and does not hotlink the file.",
  },
  {
    status: "restricted",
    title: "Restricted",
    copy: "Usable only inside the limits below. The restrictions are the reason they are not treated as ordinary catalog material.",
  },
  {
    status: "excluded",
    title: "Excluded",
    copy: "Left out of the directory. The restrictions are the reason: commercial use, product use, or use as a main image is blocked.",
  },
];

function SourceCard({ source }: { source: Source }) {
  const count = items.filter((item) => item.source_id === source.id).length;
  const restrictions = source.restrictions ?? [];
  return (
    <article className="rounded-2xl border border-line bg-elev p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-base">
          <a href={source.url} className="underline-offset-2 hover:underline" target="_blank" rel="noreferrer">
            {source.name}
          </a>
        </h3>
        <span className="rounded-full bg-plate px-2 py-0.5 text-[10px] uppercase tracking-wide text-muted">
          {source.directory_ok}
        </span>
      </div>
      <p className="mt-2 text-sm leading-relaxed">{source.licence}</p>
      <p className="mt-2 text-xs text-muted">
        {commercialLabel(source.commercial)} · {sourceAttributionLabel(source.attribution)} · {source.type} · licence
        check {source.verified}
      </p>
      {restrictions.length > 0 ? (
        <ul className="mt-3 list-disc space-y-1 pl-4 text-sm">
          {restrictions.map((restriction) => (
            <li key={restriction}>{restriction}</li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-muted">No extra restrictions recorded.</p>
      )}
      {source.notes ? <p className="mt-3 text-sm leading-relaxed text-muted">{source.notes}</p> : null}
      <p className="mt-3 text-xs text-muted">
        In this directory: {count === 0 ? "no items collected" : count}
        {source.item_count_estimate != null ? ` · Source estimate: ${source.item_count_estimate}` : ""}
      </p>
      {source.licence_source_url ? (
        <a href={source.licence_source_url} className="mt-2 inline-block text-sm text-accent" target="_blank" rel="noreferrer">
          Licence source
        </a>
      ) : null}
    </article>
  );
}

export function SourcesBoard() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-serif text-4xl tracking-tight">Sources</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
        {sources.length} sources from the research set. Included, restricted and excluded follow that status. Each card
        quotes the licence, commercial use, attribution and the restrictions that explain the grouping.
      </p>
      {groups.map((group) => {
        const rows = sources.filter((source) => source.status === group.status);
        return (
          <section key={group.status} className="mt-10">
            <h2 className="font-serif text-2xl">
              {group.title}
              <span className="ml-2 text-base text-muted">{rows.length}</span>
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{group.copy}</p>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {rows.map((source) => (
                <SourceCard key={source.id} source={source} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
