// 2026-12-10 branch pages, English 1 (owner focus: branch-level ages, prices, trial).
// Every English 1 centre page carries a per-centre FAQ block that names the centre:
//   "English 1 <Centre> memiliki 5 program Utama yaitu Small Stars (3-5 tahun), High Flyers
//    (7-9 tahun), Trailblazers (10-14 tahun), Frontrunner (15-18 tahun), dan International
//    Exam Preparation Course."
//   "Ya, di English 1 <Centre> tersedia free trial class."
//   "Biaya kursus di English 1 <Centre> dapat diketahui dengan menghubungi kami di 1500947"
// So each centre states the Small Stars age band, a free trial class and no published fee.
// The FAQ block is template-generated per centre: it is the provider's own statement about
// that centre, not an independent check of each class. Fees stay unpublished on every page.
// Three dataset branches have no /school/ page (Tamini Square, Tangcity, Pajajaran); their
// link pages render nothing readable, so they are left unchanged.
// Only the class the dataset already records is updated here; the other four programs the
// pages name are NOT added (owner decision pending).
import type { Venue } from "../types/venue";

const PAGES: Record<string, string> = {
  "english-1-aeon-sentul": "https://english1.co.id/school/bogor/sentul/",
  "english-1-bintaro-tangerang": "https://english1.co.id/school/tangerang/bintaro/",
  "english-1-cempaka-putih": "https://english1.co.id/school/jakarta/cempaka-putih/",
  "english-1-cibinong": "https://english1.co.id/school/bogor/cibinong-city-mall-bogor/",
  "english-1-cibubur": "https://english1.co.id/school/bekasi/bekasi-cibubur/",
  "english-1-cikarang": "https://english1.co.id/school/bekasi/cikarang/",
  "english-1-cikupa-tangerang": "https://english1.co.id/school/tangerang/cikupa/",
  "english-1-ciledug-tangerang": "https://english1.co.id/school/tangerang/ciledug/",
  "english-1-cileungsi": "https://english1.co.id/school/bogor/cileungsi/",
  "english-1-cinere-depok": "https://english1.co.id/school/depok/cinere/",
  "english-1-cipete": "https://english1.co.id/school/jakarta/cipete/",
  "english-1-grand-wisata": "https://english1.co.id/school/bekasi/grand-wisata/",
  "english-1-harapan-indah": "https://english1.co.id/school/bekasi/kota-harapan-indah/",
  "english-1-jagakarsa-tanjung-barat": "https://english1.co.id/school/jakarta/tanjung-barat/",
  "english-1-jatiasih": "https://english1.co.id/school/bekasi/bekasi-jatiasih/",
  "english-1-kemang-pratama": "https://english1.co.id/school/bekasi/kemangpratama-bekasi/",
  "english-1-kota-wisata": "https://english1.co.id/school/bogor/kota-wisata/",
  "english-1-margonda-depok": "https://english1.co.id/school/depok/margonda/",
  "english-1-pamulang-tangerang": "https://english1.co.id/school/tangerang/pamulang/",
  "english-1-pejaten": "https://english1.co.id/school/jakarta/pejaten/",
  "english-1-permata-hijau": "https://english1.co.id/school/jakarta/permata-hijau/",
  "english-1-pesona-square-depok": "https://english1.co.id/school/depok/pesona-square/",
  "english-1-pluit-village": "https://english1.co.id/school/jakarta/pluit/",
  "english-1-pondok-indah": "https://english1.co.id/school/jakarta/pondok-indah/",
  "english-1-puri-indah": "https://english1.co.id/school/jakarta/puri-indah/",
  "english-1-rawamangun": "https://english1.co.id/school/jakarta/rawamangun/",
  "english-1-sawangan-depok": "https://english1.co.id/school/depok/sawangan/",
  "english-1-summarecon": "https://english1.co.id/school/bekasi/bekasi-summarecon/",
  "english-1-sunter": "https://english1.co.id/school/jakarta/sunter/",
  "english-1-taman-yasmin": "https://english1.co.id/school/bogor/bgr-yasmin/",
  "english-1-tanjung-duren": "https://english1.co.id/school/jakarta/tanjung-duren/",
  "english-1-tebet": "https://english1.co.id/school/jakarta/tebet/",
};

// Age band: the centre pages disagree with themselves. The program card and the site-wide
// footer say "Small Stars (3-6 tahun)"; the per-centre FAQ says "Small Stars (3-5 tahun)".
// Owner's rule for conflicting ages: publish the safe union, so 36-71 months, and keep the
// conflict visible here rather than picking one number.

export default function enrich1210(venues: Venue[]) {
  for (const [id, pageUrl] of Object.entries(PAGES)) {
    const v = venues.find((x) => x.id === id);
    if (!v) continue;
    v.trialBooking = {
      text: "Free trial class at this branch; book via hotline 1500 947.",
      textId: "Kelas coba gratis di cabang ini; daftar lewat hotline 1500 947.",
      sourceUrl: pageUrl,
      checkedAt: "2026-12-10",
    };
    // The old card note ("Free trial class. Book via hotline ...; no fees published.") repeated
    // the trial sentence in English on the ID page. The structured line above now carries the
    // trial fact in both languages, and the prices section already says no price is published,
    // so the note is dropped rather than reworded into new public prose.
    delete v.cardNote;
    const p = v.programs.find((x) => x.name === "Small Stars");
    if (!p) continue;
    p.age = {
      minMonths: 36,
      maxMonths: 71,
      level: "branch",
      verification: "provider-confirmed",
      providerAgeUrl: pageUrl,
      sourceCheckedAt: "2026-12-10",
    };
    delete p.note; // the old brand-level note (this branch has not published its own ages) is now false
  }
}
