// Trading-status checks, one row per venue that has been read at its own source.
//
// Written from scripts/check-open-status.mjs output only. Every row here was read on the date it
// carries; the script never guesses, and a venue absent from this file has not been checked.
// States: closed = an explicit closure label on the page; no-closure-label = the page was read and
// carries no closure label; unclear = the page could not be read. None of them claims a branch is
// open (owner decision, 2026-12-14).
//
// Batch 2026-12-14: 24 of 168 venues read, all HTTP 200, all no-closure-label. 144 not read yet.
import type { Venue } from "../types/venue";

export type OpenStatusCheck = NonNullable<Venue["openStatus"]>;

export const OPEN_STATUS_CHECKS: Record<string, OpenStatusCheck> = {
  "deen-haus-alkahf-bintaro": { state: "no-closure-label", source: "https://deenhaus.com/", checkedAt: "2026-12-14" },
  "i-can-read-modernland": { state: "no-closure-label", source: "https://icanread.asia/indonesia/english/LocateUs", checkedAt: "2026-12-14" },
  "i-can-read-karawaci": { state: "no-closure-label", source: "https://icanread.asia/indonesia/english/LocateUs", checkedAt: "2026-12-14" },
  "i-can-read-bsd2": { state: "no-closure-label", source: "https://icanread.asia/indonesia/english/LocateUs", checkedAt: "2026-12-14" },
  "i-can-read-cikupa": { state: "no-closure-label", source: "https://icanread.asia/indonesia/english/LocateUs", checkedAt: "2026-12-14" },
  "i-can-read-grandwisata": { state: "no-closure-label", source: "https://icanread.asia/indonesia/english/LocateUs", checkedAt: "2026-12-14" },
  "i-can-read-cikarang": { state: "no-closure-label", source: "https://icanread.asia/indonesia/english/LocateUs", checkedAt: "2026-12-14" },
  "i-can-read-galaxy": { state: "no-closure-label", source: "https://icanread.asia/indonesia/english/LocateUs", checkedAt: "2026-12-14" },
  "music-wonderworld-bsd": { state: "no-closure-label", source: "https://musicwonderworld.com/id/", checkedAt: "2026-12-14" },
  "sociable-inclusive-learning-meruya": { state: "no-closure-label", source: "https://www.google.com/maps/search/?api=1&query=Sociable+Inclusive+Learning&query_place_id=ChIJq0nFsQT5aS4R-vX8yqrN-u0", checkedAt: "2026-12-14" },
  "morning-nest-preschool-bojongsari": { state: "no-closure-label", source: "https://www.google.com/maps/search/?api=1&query=Morning+Nest+Preschool&query_place_id=ChIJg9v8YxbpaS4Rw1e-dsRtKXY", checkedAt: "2026-12-14" },
  "kiddiegym-bogor-siliwangi": { state: "no-closure-label", source: "https://montessorischoolbogor.com/", checkedAt: "2026-12-14" },
  "aquababies-bintaro": { state: "no-closure-label", source: "https://aquababiesindonesia.id/contact/", checkedAt: "2026-12-14" },
  "aquababies-menteng": { state: "no-closure-label", source: "https://aquababiesindonesia.id/contact/", checkedAt: "2026-12-14" },
  "english-1-bintaro-tangerang": { state: "no-closure-label", source: "https://english1.co.id/school/tangerang/", checkedAt: "2026-12-14" },
  "english-1-cempaka-putih": { state: "no-closure-label", source: "https://english1.co.id/school/jakarta/", checkedAt: "2026-12-14" },
  "english-1-cikupa-tangerang": { state: "no-closure-label", source: "https://english1.co.id/school/tangerang/", checkedAt: "2026-12-14" },
  "english-1-ciledug-tangerang": { state: "no-closure-label", source: "https://english1.co.id/school/tangerang/", checkedAt: "2026-12-14" },
  "english-1-cinere-depok": { state: "no-closure-label", source: "https://english1.co.id/school/depok/", checkedAt: "2026-12-14" },
  "english-1-cipete": { state: "no-closure-label", source: "https://english1.co.id/school/jakarta/", checkedAt: "2026-12-14" },
  "english-1-jagakarsa-tanjung-barat": { state: "no-closure-label", source: "https://english1.co.id/school/jakarta/", checkedAt: "2026-12-14" },
  "english-1-pamulang-tangerang": { state: "no-closure-label", source: "https://english1.co.id/school/tangerang/pamulang/", checkedAt: "2026-12-14" },
  "english-1-pejaten": { state: "no-closure-label", source: "https://english1.co.id/school/jakarta/", checkedAt: "2026-12-14" },
  "english-1-permata-hijau": { state: "no-closure-label", source: "https://english1.co.id/school/jakarta/", checkedAt: "2026-12-14" },
};

// Applied by the venue index so every consumer sees one shape.
export function applyOpenStatus(venues: Venue[]) {
  for (const v of venues) {
    const check = OPEN_STATUS_CHECKS[v.id];
    if (check) v.openStatus = check;
  }
}
