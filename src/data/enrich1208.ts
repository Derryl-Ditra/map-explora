// 2026-12-08 Sparks Sports Academy, per-branch pass (owner yes 2026-12-08, "Enrich and verify").
// Source: the official regional class pages, read in a real browser 2026-12-08 (the plain
// text fetch of the same URLs was stale and showed Rp 60.000). Each page names the class,
// "PROMO TERBATAS! Mulai dari Rp 70.000 per kelas!", a "KUOTA PROMO SUDAH DIAMBIL 91%" line and
// a card per branch with a Book Free Trial button (name and address checked against
// academy.sparks-edu.com/lokasi/).
// - Multi Sports pages: branches listed there become "offered".
// - Dance pages (/les-modern-dance-anak/): same 25 branches as Multi Sports, same Rp 70.000
//   promo, so Dance becomes "offered" and gets the same listing. The pages show 91% of the
//   promo quota taken (Sensory pages say "Kuota Terbatas").
// - Not modelled (no program row): gymnastic pages are skipped because Gymnastics is already
//   offered everywhere; balet, basket, futsal and taekwondo have no rows; chess has no price.
// - Baby Sensory pages: branches listed there become "offered" where the venue already has
//   the Baby Sensory row. Venues with no row (Cibinong, Cibubur, Bintaro U-Town) get nothing.
// - Pondok Pinang is listed but not in the dataset; Pluit has no record. Not added.
// Ages are not touched: the pages carry no per-branch age.
import type { Venue, PriceListing } from "../types/venue";

const P = "sparks-sports-academy-";
const BASE = "https://academy.sparks-edu.com/";

const MULTI: Record<string, string[]> = {
  "kelas-multi-sport-anak/jakarta/": ["tanjung-duren", "kelapa-gading-jakarta", "kelapa-gading-2", "pejaten", "kalimalang", "sunter", "kemang-ampera", "taman-palem", "taman-mini-square"],
  "kelas-multi-sport-anak/tangerang/": ["bsd-tangerang", "tangerang-city", "teras-kota-bsd", "karawaci", "pamulang", "bintaro-utown"],
  "kelas-multi-sport-anak/bekasi/": ["cikarang", "harapan-indah-bekasi", "kemang-pratama-bekasi"],
  "kelas-multi-sport-anak/bogor/": ["cibinong", "cibubur", "pajajaran-bogor"],
  "kelas-multi-sport-anak/depok/": ["mrg", "siliwangi", "sawangan", "cinere"],
};

const DANCE: Record<string, string[]> = {
  "les-modern-dance-anak/jakarta/": MULTI["kelas-multi-sport-anak/jakarta/"],
  "les-modern-dance-anak/tangerang/": MULTI["kelas-multi-sport-anak/tangerang/"],
  "les-modern-dance-anak/bekasi/": MULTI["kelas-multi-sport-anak/bekasi/"],
  "les-modern-dance-anak/bogor/": MULTI["kelas-multi-sport-anak/bogor/"],
  "les-modern-dance-anak/depok/": MULTI["kelas-multi-sport-anak/depok/"],
};

const SENSORY: Record<string, string[]> = {
  "kelas-sensori-bayi/jakarta/": ["tanjung-duren", "kelapa-gading-jakarta", "kelapa-gading-2", "pejaten", "kalimalang", "sunter", "kemang-ampera", "taman-palem", "taman-mini-square"],
  "kelas-sensori-bayi/tangerang/": ["bsd-tangerang", "karawaci", "pamulang", "tangerang-city", "teras-kota-bsd"],
  "kelas-sensori-bayi/bekasi/": ["cikarang", "harapan-indah-bekasi", "kemang-pratama-bekasi"],
  "kelas-sensori-bayi/bogor/": ["cibinong", "cibubur", "pajajaran-bogor"],
  "kelas-sensori-bayi/depok/": ["mrg", "siliwangi", "sawangan", "cinere"],
};

const NOTE = "Limited promo, page shows 91% of the promo quota taken; Branch is listed on the official class page";

function listing(label: string, url: string): PriceListing {
  return {
    sourceKind: "official",
    label,
    amountIdr: 70000,
    unit: "per session (from-price)",
    source: "Sparks Sports Academy official class page",
    sourceUrl: BASE + url,
    checkedAt: "2026-12-08",
    note: NOTE,
  };
}

export default function enrich1208(venues: Venue[]) {
  const find = (s: string) => venues.find((x) => x.id === P + s);
  for (const [url, ids] of Object.entries(MULTI))
    for (const s of ids) {
      const v = find(s);
      if (!v) continue;
      const pr = v.programs.find((p) => p.name === "Multi Sports");
      if (pr && pr.offering === "unknown") pr.offering = "offered";
      (v.priceListings ||= []).push(listing("Multi Sports class, limited promo", url));
    }
  for (const [url, ids] of Object.entries(DANCE))
    for (const s of ids) {
      const v = find(s);
      const pr = v?.programs.find((p) => p.name === "Dance");
      if (!v || !pr) continue;
      if (pr.offering === "unknown") pr.offering = "offered";
      v.priceListings!.push(listing("Dance class, limited promo", url));
    }
  for (const [url, ids] of Object.entries(SENSORY))
    for (const s of ids) {
      const v = find(s);
      const pr = v?.programs.find((p) => p.name.startsWith("Baby Sensory"));
      if (!v || !pr) continue;
      if (pr.offering === "unknown") pr.offering = "offered";
      (v.priceListings ||= []).push(listing("Baby Sensory class, limited promo", url));
    }
}
