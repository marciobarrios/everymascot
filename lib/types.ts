export type DirectoryOk = "embed" | "link-only" | "no";
export type SourceStatus = "included" | "restricted" | "excluded";
export type Verified = "yes" | "partial" | "no";

export type Item = {
  id: string;
  name: string;
  source_id: string;
  item_url: string;
  image_url: string;
  extra_urls?: Record<string, string>;
  tags: string[];
  description: string;
  format: string;
  animated: boolean;
  licence: string;
  notes?: string;
  is_pack?: boolean;
  image_verified?: boolean;
};

export type Source = {
  id: string;
  name: string;
  url: string;
  type: string;
  licence: string;
  commercial: boolean | "varies";
  attribution: boolean | "varies" | "appreciated";
  restrictions?: string[];
  item_count_estimate?: string | number;
  has_api?: boolean;
  how_to_get_items?: string;
  notes?: string;
  licence_source_url?: string;
  verified: Verified;
  directory_ok: DirectoryOk;
  status: SourceStatus;
  padel_fit?: number;
};

export type Generator = {
  source_id: string;
  name: string;
  integration: string[];
  api: string | null;
  url_params: string | null;
  iframe: boolean;
  open_source: string | null;
  how: string;
  output: string;
  live_preview_for_site: string;
  licence: string;
};
