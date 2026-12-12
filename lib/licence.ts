import type { Item, Source } from "@/lib/types";

export type AttributionNeed = "required" | "notice" | "appreciated" | "none";

export function licenceShort(licence: string): string {
  const value = licence.toLowerCase();
  if (value.includes("cc-by-sa") || value.includes("cc by-sa") || value.includes("cc by sa")) {
    return "CC BY-SA";
  }
  if (value.includes("cc-by-3") || value.includes("cc by 3")) return "CC BY 3.0";
  if (value.includes("cc-by") || value.includes("cc by")) return "CC BY";
  if (value.includes("cc0") || value.includes("cc-0")) return "CC0";
  if (value.startsWith("mit")) return "MIT";
  if (value.includes("lottie")) return "Lottie";
  if (value.includes("artist")) return "Artist terms";
  if (value.includes("acknowledg")) return "Credit";
  return "See licence";
}

export function licenceTone(short: string): string {
  if (short === "CC0") return "bg-accent-soft text-accent";
  if (short.startsWith("CC BY")) return "bg-[#f6ebe1] text-clay dark:bg-[#3a2a20]";
  if (short === "MIT") return "bg-plate text-ink";
  return "bg-plate text-muted";
}

export function attributionNeed(item: Item, source: Source): AttributionNeed {
  if (source.attribution === true) return "required";
  if (source.attribution === false) return "none";
  if (source.attribution === "appreciated") return "appreciated";
  const licence = item.licence.toLowerCase();
  if (licence.includes("cc-by") || licence.includes("cc by") || licence.includes("acknowledg")) {
    return "required";
  }
  if (licence.includes("mit")) return "notice";
  if (licence.includes("cc0") || licence.includes("cc-0")) return "none";
  if (licence.includes("artist") || licence.includes("free for personal and commercial")) return "none";
  return "notice";
}

export function attributionLabel(need: AttributionNeed): string {
  switch (need) {
    case "required":
      return "Attribution required";
    case "notice":
      return "Keep the licence notice";
    case "appreciated":
      return "Attribution appreciated";
    case "none":
      return "No attribution required";
  }
}

export function sourceAttributionLabel(value: Source["attribution"]): string {
  if (value === true) return "Attribution required";
  if (value === false) return "No attribution required";
  if (value === "appreciated") return "Attribution appreciated";
  return "Attribution varies";
}

export function commercialLabel(value: Source["commercial"]): string {
  if (value === true) return "Commercial use: yes";
  if (value === false) return "Commercial use: no";
  return "Commercial use: varies";
}
