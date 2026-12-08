// 2026-12-08 Sparks Sports Academy, per-branch pass (owner yes 2026-12-08, "Enrich and verify").
// Source: the official regional class pages, read 2026-12-08. Each page names the class,
// its limited promo price per class, and the branches it lists (name and address checked
// against academy.sparks-edu.com/lokasi/).
// - Multi Sports pages: branches listed there become "offered". The Jakarta page lists a
//   "Pejaten" card carrying Kalimalang's address, so Pejaten and Kalimalang are left out.
// - Baby Sensory pages: branches listed there become "offered" where the venue already has
//   the program row. Venues with no Baby Sensory row (Cibinong, Cibubur) get nothing.
// Ages are not touched: the pages carry no per-branch age. The promo has no end date on the
// page, which the price note says.
import type { Venue, PriceListing } from "../types/venue";

const P = "sparks-sports-academy-";
const BASE = "https://academy.sparks-edu.com/";

const MULTI: Record<string, { url: string; ids: string[]; amount: number; from?: boolean }> = {
  jakarta: { url: "kelas-multi-sport-anak/jakarta/", amount: 60000, ids: ["tanjung-duren", "kelapa-gading-jakarta", "kelapa-gading-2", "sunter", "kemang-ampera", "taman-palem"] },
  tangerang: { url: "kelas-multi-sport-anak/tangerang/", amount: 60000, ids: ["bsd-tangerang", "tangerang-city", "teras-kota-bsd", "karawaci"] },
  bekasi: { url: "kelas-multi-sport-anak/bekasi/", amount: 60000, ids: ["cikarang", "harapan-indah-bekasi", "kemang-pratama-bekasi"] },
  bogor: { url: "kelas-multi-sport-anak/bogor/", amount: 70000, from: true, ids: ["cibinong", "cibubur", "pajajaran-bogor"] },
  depok: { url: "kelas-multi-sport-anak/depok/", amount: 60000, ids: ["mrg", "siliwangi"] },
};

const SENSORY: Record<string, { url: string; ids: string[] }> = {
  jakarta: { url: "kelas-sensori-bayi/jakarta/", ids: ["tanjung-duren", "kelapa-gading-jakarta", "kelapa-gading-2", "pejaten", "kalimalang", "sunter", "kemang-ampera", "taman-palem", "taman-mini-square"] },
  tangerang: { url: "kelas-sensori-bayi/tangerang/", ids: ["bsd-tangerang", "karawaci", "pamulang", "tangerang-city", "teras-kota-bsd"] },
  bekasi: { url: "kelas-sensori-bayi/bekasi/", ids: ["cikarang", "harapan-indah-bekasi", "kemang-pratama-bekasi"] },
  bogor: { url: "kelas-sensori-bayi/bogor/", ids: ["cibinong", "cibubur", "pajajaran-bogor"] },
  depok: { url: "kelas-sensori-bayi/depok/", ids: ["mrg", "siliwangi", "sawangan"] },
};

const CHECKED = "2026-12-08";
const NOTE = "Limited promo, no end date stated; Branch is listed on the official class page";

function listing(label: string, amount: number, from: boolean | undefined, url: string): PriceListing {
  return {
    sourceKind: "official",
    label,
    amountIdr: amount,
    unit: from ? "per session (from-price)" : "per session",
    source: "Sparks Sports Academy official class page",
    sourceUrl: BASE + url,
    checkedAt: CHECKED,
    note: NOTE,
  };
}

export default function enrich1208(venues: Venue[]) {
  const find = (s: string) => venues.find((x) => x.id === P + s);
  for (const r of Object.values(MULTI))
    for (const s of r.ids) {
      const v = find(s);
      if (!v) continue;
      const pr = v.programs.find((p) => p.name === "Multi Sports");
      if (pr && pr.offering === "unknown") pr.offering = "offered";
      (v.priceListings ||= []).push(listing("Multi Sports class, limited promo", r.amount, r.from, r.url));
    }
  for (const r of Object.values(SENSORY))
    for (const s of r.ids) {
      const v = find(s);
      const pr = v?.programs.find((p) => p.name.startsWith("Baby Sensory"));
      if (!v || !pr) continue;
      if (pr.offering === "unknown") pr.offering = "offered";
      (v.priceListings ||= []).push(listing("Baby Sensory class, limited promo", 60000, false, r.url));
    }
}
