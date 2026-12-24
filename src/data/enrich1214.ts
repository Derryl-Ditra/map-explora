// 2026-12-14 SMARTKIDZ Kelapa Gading: the provider publishes no fee, and the only price row on
// this venue came from a partner listing that the #125 audit already failed.
//
// What the provider's own pages say (all read 2026-12-14):
//   - Branch page smartkidz.co.id/cabang/kelapa-gading: address matches this venue record and
//     "Program untuk si kecil" lists one program, "Preschool 2-3 Tahun". No fee.
//   - Program page smartkidz.co.id/program/preschool: ages 2-3 tahun. No fee.
//   - Provider article smartkidz.co.id/artikel/cari-preschool-di-jurumudi: "Untuk jadwal, biaya,
//     dan ketentuan pendaftaran Preschool Smartkidz ... sebaiknya tanyakan langsung kepada admin
//     cabang", i.e. the provider directs fee questions to the branch.
// The Happy Kamper row (Rp400.000 registration) could not be confirmed against the provider, so it
// is removed rather than shown: no published fee is the honest record. Removing the last price row
// also means the priced count drops by one, which the count guards record with this date.
//
// The venue's pendingReverification flag from the #125 audit is cleared here because the record now
// rests on the provider's own branch page instead of partner data, and the audit's concern (partner
// ages and prices that failed verification) is answered by dropping the unconfirmed price and
// recording the provider-confirmed age.
//
// Second change in this file, 2026-12-14: The Swim Starter (Kalideres) swim trial price re-read.
// Source happykamper.io/id/activities/coba-kelas-renang-anak-di-kalideres was read again today and
// still shows "Harga mulai Rp 25.000" and the price option "Trial Class Rp 25.000", provider
// THE SWIM STARTER, location Kecamatan Kalideres, ages 4-14. The stored partner row (Rp25.000,
// per session) matches the source, so only its checkedAt moves to today. No amount, label, unit
// or source changes, and the venue's lastCheckedAt stays as it was.
import type { Venue } from "../types/venue";
// enrich1214 is the last overlay in the venues.ts chain, and it runs the later overlays at the end so
// that they do not have to touch the generated venues.ts (it is over the editor size limit and every
// hand edit there is a merge risk). Order: enrich1216, enrich1217, enrich1218, enrich1219, then enrich1220, so the
// newest dated read is the one that lands last.
import enrich1216 from "./enrich1216";
import enrich1217 from "./enrich1217";
import enrich1218 from "./enrich1218";
import enrich1219 from "./enrich1219";
import enrich1220 from "./enrich1220";
import enrich1222 from "./enrich1222";
import enrich1223 from "./enrich1223";
import enrich1221 from "./enrich1221";
import enrich1225 from "./enrich1225";

const BRANCH_URL = "https://smartkidz.co.id/cabang/kelapa-gading";
const PARTNER_URL = "https://happykamper.io/id/activities/biaya-pendaftaran";
const CHECKED = "2026-12-14";

export default function enrich1214(venues: Venue[]) {
  enrich1216(venues);
  enrich1217(venues);
  enrich1218(venues);
  enrich1219(venues);
  enrich1220(venues);
  enrich1221(venues);
  enrich1222(venues);
  enrich1223(venues);
  enrich1225(venues);
  // Price re-read 2026-12-14. Only a row whose stored amount still matches the source page gets a
  // new checkedAt. A row that no longer matches is left alone, not silently re-dated.
  const PRICE_RECHECK: Array<[string, string, number]> = [
    ["swim-starter-kalideres", "coba-kelas-renang-anak-di-kalideres", 25000],
  ];
  for (const [id, urlPart, amount] of PRICE_RECHECK) {
    const v = venues.find((x) => x.id === id);
    if (!v?.priceListings) continue;
    for (const p of v.priceListings) {
      if (p.amountIdr === amount && p.sourceUrl.includes(urlPart)) p.checkedAt = CHECKED;
    }
  }

  for (const v of venues) {
    if (v.id !== "smartkidz-kelapa-gading") continue;

    if (!v.programs.some((p) => p.age.providerAgeUrl === BRANCH_URL)) {
      v.programs = [
        ...v.programs,
        {
          name: "Preschool",
          offering: "offered",
          age: {
            minMonths: 24,
            maxMonths: 36,
            level: "branch",
            verification: "provider-confirmed",
            providerAgeUrl: BRANCH_URL,
            sourceCheckedAt: CHECKED,
          },
        },
      ];
    }

    const kept = (v.priceListings ?? []).filter((p) => p.sourceUrl !== PARTNER_URL);
    if (kept.length !== (v.priceListings ?? []).length) {
      v.priceListings = kept;
    }

    // The partner row's age claim is the same unverified partner data the audit failed: drop it too,
    // so the glance tile's "confirmed here" link points at the provider's branch page rather than at
    // a partner listing that could not be confirmed.
    const keptPrograms = v.programs.filter((p) => p.age.providerAgeUrl !== PARTNER_URL);
    if (keptPrograms.length !== v.programs.length) {
      v.programs = keptPrograms;
    }

    v.pendingReverification = undefined;
    v.lastCheckedAt = CHECKED;
  }
}
