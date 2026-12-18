// 2026-12-17 contact route, owner instruction: social first, then a website we can verify, then the
// Maps listing. Two jobs in this file.
//
// 1. Remove website links that are actually unusable. Each was retried in a rendered browser on
//    2026-12-16 and failed there too, not only on a plain fetch:
//      - icanread.co.id: browser route answered with the provider's own proxy error, plain fetch
//        timed out on every URL. Hostname resolves; not usable by us. Restored on 2026-12-18 in
//        enrich1219: the domain answers again and the finder renders branch cards, so this list no
//        longer decides the I Can Read website.
//      - gymnademics.id: proxy error rendered, and the domain no longer resolves on a plain fetch.
//      - studiorenang.com: proxy error rendered, and the outlet pages serve injected gambling spam
//        (confirmed by hand on /outlet/007/). The domain is on the dead-link list.
//      - outgrow.id: loads and answers with its own "WordPress - Error" page, 93 characters of text.
//    rockstaracademy.com and tiket.com are NOT removed: they answer 403 to a plain fetch and open
//    normally in a browser, so they are bot blocking rather than dead.
//
// 2. Record the active-social verdict that decides the contact route. Bar: three posts in the last
//    60 days on Instagram or TikTok; the latest post date travels with the verdict either way.
//      - StudioRenang (brand handle @studiorenang): TikTok active, 12 posts inside the window, latest
//        2026-12-14. Instagram latest post 2026-12-15. Both platforms pass the bar; the route stays
//        on TikTok, the platform already on the record.
//      - I Can Read (brand handle @icanread_indonesia): Instagram active, posts at 2026-12-15,
//        2026-12-01 and 2026-11-27, latest 2026-12-15.
//      - Outgrow (@outgrow.id): active, latest post 2026-12-13. Corrected on 2026-12-17: the first
//        read opened three posts and called it inactive on one date inside the window. Its full grid
//        carries three dates inside the window (2026-12-13, 2026-12-05, 2026-11-26), so the bar is
//        met. Method note in enrich1218.
//      - Gymnademics: no Instagram or TikTok found, so no handle is recorded and the venue keeps no
//        social route rather than a guessed one.
import type { Venue } from "../types/venue";

const CHECKED = "2026-12-16";
const REMOVE_WEBSITE = ["i-can-read-", "gymnademics-", "studiorenang-", "outgrow-"];

const SOCIAL: Array<[string, "instagram" | "tiktok", boolean, string]> = [
  ["studiorenang-", "tiktok", true, "2026-12-14"],
  ["i-can-read-", "instagram", true, "2026-12-15"],
  ["outgrow-", "instagram", true, "2026-12-13"],
];

export default function enrich1217(venues: Venue[]) {
  for (const v of venues) {
    if (REMOVE_WEBSITE.some((p) => v.id.startsWith(p))) {
      // Only the public website link goes. sourceUrl stays: it is the record's provenance, and the
      // dead-link list is what hides an unusable URL from every render surface.
      v.website = undefined;
    }
    for (const [prefix, platform, active, latestPost] of SOCIAL) {
      if (!v.id.startsWith(prefix)) continue;
      if (platform === "tiktok" && !v.tiktok) continue;
      if (platform === "instagram" && !v.instagram) continue;
      v.social = { platform, active, latestPost, checkedAt: CHECKED };
    }
  }
}
