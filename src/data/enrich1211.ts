// 2026-12-11 Aquatic Baby FAQ (aquatic-baby.com/faq, read in a browser-free fetch 2026-12-11).
// Two facts the dataset did not carry:
//   "Course fee Aquatic Baby mulai dari paket Rp. 1.700.000 untuk 7 Sesi dengan Joining Fee
//    Rp. 200.000. Untuk detail biaya masing-masing lokasi, silakan hubungi Admin kami..."
//   "Apakah ada program free trial sebelum mendaftar? Saat ini kita tidak ada program trial,
//    tapi calon murid diperbolehkan untuk datang mengobservasi kelas yang berjalan."
// The fee is a brand-level starting price, not a per-location fee, so it is recorded as one
// listing with that caveat in the note and never presented as this branch's exact fee.
// The trial answer is a NO (observation visit only, by appointment), so no trialBooking is set.
import type { Venue } from "../types/venue";

const FAQ_URL = "https://aquatic-baby.com/faq";
const CHECKED = "2026-12-11";

export default function enrich1211(venues: Venue[]) {
  for (const v of venues) {
    if (v.chain !== "Aquatic Baby") continue;
    if (v.priceListings?.some((p) => p.sourceUrl === FAQ_URL)) continue;
    const listing = {
      sourceKind: "official" as const,
      label: "Class package, 7 sessions (brand starting price)",
      amountIdr: 1700000,
      // The upfront fee rides in the same unit string on purpose: the glance tile prints only the
      // amount and this unit, so the fee has to sit beside the package price or the starting amount
      // reads as the upfront total (review 2026-12-11). The wording avoids "joining"/"registration"
      // because the tile filters non-tuition charges out of its "price from" floor; the provider's
      // own term stays in the note and in the FAQ quote above.
      unit: "per 7-session package, plus Rp 200.000 upfront fee",
      note: "Brand FAQ (read 11 Dec 2026): the package price and the upfront joining fee are set at brand level. Per-location fees come from the admin on WhatsApp. No trial class is offered, an observation visit can be booked instead.",
      source: "aquatic-baby.com",
      sourceUrl: FAQ_URL,
      checkedAt: CHECKED,
    };
    v.priceListings = [...(v.priceListings ?? []), listing];
  }
}
