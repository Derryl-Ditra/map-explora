// 2026-12-06 trial/booking structured field, first population (owner-approved field, 2026-12-06).
// Rockstar Academy: the official free-trial request page lists every branch (re-read
// 2026-12-06). The field text states only what that page shows. The "11-week terms;
// register before class, no same-day signup" sentence comes from the separate Rules &
// Policies page (read 2026-11-24) and stays on the per-branch cardNote from enrich1124
// until the components PR renders this field, so nothing visible is lost.
import type { Venue } from "../types/venue";

const IDS = [
  "rockstar-academy-aeon-mall-bsd-city",
  "rockstar-academy-aeon-mall-sentul-city",
  "rockstar-academy-aeon-mall-deltamas",
  "rockstar-academy-central-park-2",
  "rockstar-academy-gajah-mada-plaza",
  "rockstar-academy-gandaria-city",
  "rockstar-academy-grand-metropolitan-bekasi",
  "rockstar-academy-hampton-square",
  "rockstar-academy-kota-kasablanka",
  "rockstar-academy-lippo-mall-kemang",
  "rockstar-academy-lippo-mall-puri",
  "rockstar-academy-lippo-plaza-ekalokasari",
  "rockstar-academy-living-world-alam-sutera",
  "rockstar-academy-lotte-mart-bintaro",
  "rockstar-academy-mall-of-indonesia",
  "rockstar-academy-pik-avenue",
  "rockstar-academy-pesona-square",
  "rockstar-academy-pluit-village",
  "rockstar-academy-tsm-cibubur",
  "rockstar-academy-the-park-pejaten",
];

export default function enrich1206(venues: Venue[]) {
  for (const id of IDS) {
    const v = venues.find((x) => x.id === id);
    if (v)
      v.trialBooking = {
        text: "Free trial bookable on the official site.",
        textId: "Coba gratis bisa dipesan di situs resmi.",
        sourceUrl: "https://www.rockstaracademy.com/freetrial",
        checkedAt: "2026-12-06",
      };
  }
}
