// 2026-12-09 trial/booking field, Sparks Sports Academy (owner yes, 2026-12-09).
// The official regional class pages (read in a real browser 2026-12-08) show a branch card
// with a "Book Free Trial" button for each of these 25 branches. The line reuses the
// Sparks Swim wording approved on 2026-12-07. No booking link or phone is stated.
// Pondok Pinang and Pluit are listed on the pages but are not in the dataset.
import type { Venue } from "../types/venue";

const REGION: Record<string, string[]> = {
  "jakarta": ["tanjung-duren", "kelapa-gading-jakarta", "kelapa-gading-2", "pejaten", "kalimalang", "sunter", "kemang-ampera", "taman-palem", "taman-mini-square"],
  "tangerang": ["bsd-tangerang", "tangerang-city", "teras-kota-bsd", "karawaci", "pamulang", "bintaro-utown"],
  "bekasi": ["cikarang", "harapan-indah-bekasi", "kemang-pratama-bekasi"],
  "bogor": ["cibinong", "cibubur", "pajajaran-bogor"],
  "depok": ["mrg", "siliwangi", "sawangan", "cinere"],
};

export default function enrich1209(venues: Venue[]) {
  for (const [region, slugs] of Object.entries(REGION))
    for (const s of slugs) {
      const v = venues.find((x) => x.id === "sparks-sports-academy-" + s);
      if (v)
        v.trialBooking = {
          text: "Official site offers a free trial class at its listed branches.",
          textId: "Situs resmi menyediakan kelas coba gratis di cabang yang tercantum.",
          sourceUrl: `https://academy.sparks-edu.com/kelas-multi-sport-anak/${region}/`,
          checkedAt: "2026-12-09",
        };
    }
}
