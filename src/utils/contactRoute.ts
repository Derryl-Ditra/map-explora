// Which link a parent should be sent to first, owner decision 2026-12-16: an active Instagram or
// TikTok, then a provider website we can actually open, then the Google Maps listing. The label
// always names the target, so an Instagram route reads Instagram and never "website".
import type { Venue } from "@/types/venue";

export type ContactKind = "instagram" | "tiktok" | "website" | "maps";
export type ContactRoute = { kind: ContactKind; url: string };

const mapsListing = (v: Venue): string | null => {
  const url = v.openingHours?.sourceUrl || "";
  return /google\.[a-z.]+\/maps/.test(url) ? url : null;
};

export function contactRoute(v: Venue): ContactRoute | null {
  if (v.social?.active) {
    if (v.social.platform === "tiktok" && v.tiktok) return { kind: "tiktok", url: v.tiktok };
    if (v.social.platform === "instagram" && v.instagram) return { kind: "instagram", url: v.instagram };
  }
  if (v.website) return { kind: "website", url: v.website };
  const maps = mapsListing(v);
  return maps ? { kind: "maps", url: maps } : null;
}

export function contactLabel(kind: ContactKind, lang: "en" | "id"): string {
  if (kind === "instagram") return "Instagram";
  if (kind === "tiktok") return "TikTok";
  if (kind === "website") return lang === "id" ? "Situs web" : "Website";
  return "Google Maps";
}
