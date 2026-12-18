// 2026-12-18 I Can Read source restore, owner decision relayed the same day after the evidence pass.
//
// Why this reverses part of enrich1217: on 2026-12-16 icanread.co.id timed out on a plain fetch and
// its rendered route answered with the provider's proxy error, so the website link was removed as
// unusable. On 2026-12-18 the domain answers again: a plain fetch returns 200 with about 2,000
// characters of text, and the rendered finder lists branch cards with a full address, a WhatsApp
// number, a branch email, a "Daftar Sekarang" button and a "Detail Lokasi & Jam Operasional" link.
// The site was read six times between 02:08 and 02:19 and again at 05:50 with no failure, so the
// restore rests on a live site, not a lucky read. It is still a young recovery: if it dies again the
// link goes back on the dead-link list rather than being patched around.
//
// All 27 i-can-read-* rows get the finder URL. Three of them (i-can-read-ciledug,
// i-can-read-i-can-read, i-can-read-kalimalang) are official-chain-program rows that publicInventory
// does not show, so the visible effect is on the 24 public branches.
//
// The trial line comes from the provider's own trial page, https://icanread.co.id/trial/, which says
// in Indonesian that filling the form gets a placement test and a free trial class ("dapatkan tes
// penempatan dan kelas percobaan gratis"), and whose form carries a "CENTRE TERDEKAT" selector. That
// is a brand-level offer booked against a chosen centre, so the text says so and does not claim the
// branch printed it. The page was read on 2026-12-18.
import type { Venue } from "../types/venue";

const CHECKED = "2026-12-18";
const FINDER = "https://icanread.co.id/location/";
const TRIAL = "https://icanread.co.id/trial/";

export default function enrich1219(venues: Venue[]) {
  for (const v of venues) {
    if (!v.id.startsWith("i-can-read-")) continue;
    v.website = FINDER;
    v.trialBooking = {
      text: "Free placement test and trial class, booked through the provider's form for the nearest centre.",
      textId: "Tes penempatan dan kelas percobaan gratis, didaftarkan lewat formulir penyedia untuk cabang terdekat.",
      sourceUrl: TRIAL,
      checkedAt: CHECKED,
    };
  }
}
