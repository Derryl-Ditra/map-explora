// 2026-12-17 social-verdict pass. Owner bar (2026-12-16): a handle counts as active only when it
// carries three posts inside the last 60 days, and the latest post date travels with the verdict
// either way. A handle that fails the bar is never called active on a single post date.
//
// How each profile was read: signed out, in a rendered browser, one at a time, on 2026-12-17. The
// post grid was decoded in full rather than sampled. Each post's creation time comes from its own
// post code (Instagram) or video id (TikTok); both decoders were checked against pages opened by
// hand (nine Instagram posts, and @studiorenang's newest TikTok video, which reads 2026-12-14 both
// ways). Sampling three posts is what produced two wrong verdicts earlier the same day - Music
// Wonderworld and Outgrow both looked inactive because the three posts opened were the old or
// pinned ones, while their grids sit well inside the window. The full grid is the method here.
//
// StudioRenang, I Can Read and Outgrow are recorded in enrich1217; this file carries the other 32
// handles, so no handle has two rows. Route precedence stays the owner's: an active verdict wins.
// When a venue has both platforms active, the platform already on its record stays, so a route does
// not flip between two live accounts for no reason; otherwise the more recent post wins.
import type { Venue } from "../types/venue";

const CHECKED = "2026-12-17";

type Platform = "instagram" | "tiktok";

// handle, platform, active, latest post date.
// The four handles that fail the bar are kept with their latest date, so a card can say when the
// account last posted instead of implying it is dead or pretending it is live:
//   sociable.learning 2 posts inside the window (2026-11-03, 2026-10-26), newest is 2026-11-03
//   thefuntasticgym   newest 2026-10-17, 61 days old, nothing else inside the window
//   kinderraplay      newest 2026-08-20
//   smartkidz.kelapagading newest 2026-06-16
//   english1.indonesia on TikTok 2026-12-05 and 2026-11-25 only; its Instagram passes the bar
//   aquaticbabyid on TikTok 2026-11-18 and 2026-11-18 only; its Instagram passes the bar
const VERDICTS: Array<[string, Platform, boolean, string]> = [
  ["english1.indonesia", "instagram", true, "2026-12-14"],
  ["sparks_sportsacademy", "instagram", true, "2026-12-16"],
  ["rockstaracademyindonesia", "instagram", true, "2026-12-16"],
  ["sparks_swim", "instagram", true, "2026-12-16"],
  ["anakairswimschool", "instagram", true, "2026-12-16"],
  ["brightlittlestars_edu", "instagram", true, "2026-12-15"],
  ["kiddies_88", "instagram", true, "2026-12-16"],
  ["buumiplayscape", "instagram", true, "2026-12-16"],
  ["aquababiesindonesia", "instagram", true, "2026-12-16"],
  ["aquaticbabyid", "instagram", true, "2026-12-16"],
  ["gavrila_gymnastics", "instagram", true, "2026-12-05"],
  ["music.wonderworld", "instagram", true, "2026-12-12"],
  ["kiddieland_bogor", "instagram", true, "2026-12-15"],
  ["goldenbabyschooljakarta", "instagram", true, "2026-12-15"],
  ["kindyroojakarta", "instagram", true, "2026-12-16"],
  ["letsgogrow.id", "instagram", true, "2026-12-15"],
  ["swimgenesis", "instagram", true, "2026-12-16"],
  ["membumi.playspace", "instagram", true, "2026-12-16"],
  ["bloomspace.indonesia", "instagram", true, "2026-12-14"],
  ["bnmontessori", "instagram", true, "2026-12-15"],
  ["kimiandfriends.montessori", "instagram", true, "2026-12-12"],
  ["sociable.learning", "instagram", false, "2026-11-03"],
  ["thefuntasticgym", "instagram", false, "2026-10-17"],
  ["kinderraplay", "instagram", false, "2026-08-20"],
  ["smartkidz.kelapagading", "instagram", false, "2026-06-16"],
  ["sparkssportsacademy", "tiktok", true, "2026-12-16"],
  ["buumiplayscape", "tiktok", true, "2026-12-08"],
  ["goldenbabytreeschool", "tiktok", true, "2026-12-15"],
  ["rockstaracademyofficial", "tiktok", true, "2026-12-16"],
  ["english1.indonesia", "tiktok", false, "2026-12-05"],
  ["aquaticbabyid", "tiktok", false, "2026-11-18"],
];

const handleOf = (url: string): string => {
  const last = url.replace(/\/+$/, "").split("/").pop() || "";
  return last.replace(/^@/, "");
};

export default function enrich1218(venues: Venue[]) {
  const byKey = new Map<string, { platform: Platform; active: boolean; latestPost: string }>();
  for (const [handle, platform, active, latestPost] of VERDICTS) {
    byKey.set(`${platform}:${handle}`, { platform, active, latestPost });
  }
  for (const v of venues) {
    const found: Array<{ platform: Platform; active: boolean; latestPost: string }> = [];
    for (const platform of ["instagram", "tiktok"] as const) {
      const url = platform === "instagram" ? v.instagram : v.tiktok;
      if (!url) continue;
      const verdict = byKey.get(`${platform}:${handleOf(url)}`);
      if (verdict) found.push(verdict);
    }
    if (found.length === 0) continue;
    const active = found.filter((f) => f.active);
    if (active.length === 0) {
      const keep = found.find((f) => f.platform === v.social?.platform) || found[0];
      v.social = { ...keep, checkedAt: CHECKED };
      continue;
    }
    const keep =
      active.find((f) => f.platform === v.social?.platform) ||
      active.slice().sort((a, b) => {
        if (a.latestPost !== b.latestPost) return a.latestPost < b.latestPost ? 1 : -1;
        return a.platform === "instagram" ? -1 : 1;
      })[0];
    v.social = { ...keep, checkedAt: CHECKED };
  }
}
