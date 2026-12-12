import { licenceShort, licenceTone } from "@/lib/licence";
import { cn } from "@/lib/cn";

export function LicenceBadge({ licence }: { licence: string }) {
  const short = licenceShort(licence);
  return (
    <span
      title={licence}
      className={cn(
        "inline-flex shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide",
        licenceTone(short),
      )}
    >
      {short}
    </span>
  );
}
