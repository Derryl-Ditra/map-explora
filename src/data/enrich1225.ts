// 2026-12-25 English 1 opening hours and trial availability, from the provider's own branch pages.
//
// english1.co.id prints a page per branch at /school/<area>/<branch>/ (the full list is
// english1.co.id/center-experience-sitemap.xml). Each page states that branch's opening hours under
// "Jam Operasional", its street address, and answers "Ya, di English 1 <branch> tersedia free trial
// class" in its FAQ. All 35 branches below were read on 2026-12-25 with a plain fetch, and each page
// was matched to its record by the branch name the page prints and the address it prints, not by the
// URL slug: slug matching alone sent Cikupa, Ciledug, Pamulang, Tangcity and Cibubur to Cisauk,
// Tamini Square to Pesona Square, AEON Sentul to Sleman and Taman Yasmin to Taman Mini.
//
// The hours are the centre's opening hours, not class times, so they carry no "school" kind: the label
// stays the generic one. The fee question on
// the same pages is answered by "hubungi kami di 1500947", so no price is recorded from them.
import type { Venue } from "../types/venue";

const CHECKED = "2026-12-25";

const PAGES: Record<string, { url: string; text: string }> = {
  "english-1-aeon-sentul": { url: "https://english1.co.id/school/bogor/sentul/", text: "Mon-Fri 10:00-21:00, Sat-Sun 10:00-19:00" },
  "english-1-bintaro-tangerang": { url: "https://english1.co.id/school/tangerang/bintaro/", text: "Mon-Fri 09:00-19:30, Sat 09:00-16:00, Sun 11:00-16:00" },
  "english-1-cempaka-putih": { url: "https://english1.co.id/school/jakarta/cempaka-putih/", text: "Mon-Fri 09:00-20:00, Sat 11:00-17:00, Sun 11:00-16:00" },
  "english-1-cibinong": { url: "https://english1.co.id/school/bogor/cibinong-city-mall-bogor/", text: "Mon-Fri 10:00-21:00, Sat-Sun 10:00-18:00" },
  "english-1-cibubur": { url: "https://english1.co.id/school/bekasi/bekasi-cibubur/", text: "Mon-Fri 09:00-21:00, Sat 08:00-19:00, Sun 10:00-15:00" },
  "english-1-cikarang": { url: "https://english1.co.id/school/bekasi/cikarang/", text: "Mon 09:00-18:00, Tue-Fri 09:00-20:00, Sat 09:00-15:30, Sun 09:00-15:00" },
  "english-1-cikupa-tangerang": { url: "https://english1.co.id/school/tangerang/cikupa/", text: "Mon-Fri 09:00-21:00, Sat 09:00-17:00, Sun closed" },
  "english-1-ciledug-tangerang": { url: "https://english1.co.id/school/tangerang/ciledug/", text: "Mon-Fri 09:00-21:00, Sat-Sun 09:00-19:00" },
  "english-1-cileungsi": { url: "https://english1.co.id/school/bogor/cileungsi/", text: "Mon-Fri 09:00-21:00, Sat-Sun 09:00-18:00" },
  "english-1-cinere-depok": { url: "https://english1.co.id/school/depok/cinere/", text: "Mon-Fri 09:00-21:00, Sat-Sun 08:30-17:30" },
  "english-1-cipete": { url: "https://english1.co.id/school/jakarta/cipete/", text: "Mon-Fri 09:00-19:30, Sat 09:00-15:30, Sun 10:00-13:00" },
  "english-1-grand-wisata": { url: "https://english1.co.id/school/bekasi/grand-wisata/", text: "Mon-Fri 09:00-21:00, Sat-Sun 09:00-18:00" },
  "english-1-harapan-indah": { url: "https://english1.co.id/school/bekasi/kota-harapan-indah/", text: "Mon-Fri 09:00-20:00, Sat 09:00-16:00, Sun 10:00-16:00" },
  "english-1-jagakarsa-tanjung-barat": { url: "https://english1.co.id/school/jakarta/tanjung-barat/", text: "Mon-Fri 10:00-21:00, Sat-Sun 10:00-18:00" },
  "english-1-jatiasih": { url: "https://english1.co.id/school/bekasi/bekasi-jatiasih/", text: "Mon-Fri 09:00-21:00, Sat-Sun 09:00-18:00" },
  "english-1-kemang-pratama": { url: "https://english1.co.id/school/bekasi/kemangpratama-bekasi/", text: "Mon-Thu 09:00-20:30, Fri 09:00-18:30, Sat 09:00-15:30, Sun 10:00-16:00" },
  "english-1-kota-wisata": { url: "https://english1.co.id/school/bogor/kota-wisata/", text: "Mon-Fri 09:00-20:30, Sat 09:00-18:30, Sun 09:00-14:00" },
  "english-1-margonda-depok": { url: "https://english1.co.id/school/depok/margonda/", text: "Mon-Thu 09:00-21:00, Fri-Sat 09:00-19:00, Sun 10:00-17:00" },
  "english-1-pajajaran": { url: "https://english1.co.id/school/bogor/bgr-padjajaran/", text: "Mon-Fri 09:00-20:30, Sat-Sun 09:00-18:00" },
  "english-1-pamulang-tangerang": { url: "https://english1.co.id/school/tangerang/pamulang/", text: "Mon-Fri 09:00-21:00, Sat-Sun 09:00-18:00" },
  "english-1-pejaten": { url: "https://english1.co.id/school/jakarta/pejaten/", text: "Mon-Fri 10:00-20:00, Sat-Sun 10:00-17:00" },
  "english-1-permata-hijau": { url: "https://english1.co.id/school/jakarta/permata-hijau/", text: "Mon-Fri 09:00-21:00, Sat 08:30-16:30, Sun 09:00-14:00" },
  "english-1-pesona-square-depok": { url: "https://english1.co.id/school/depok/pesona-square/", text: "Mon-Sat 10:00-21:00, Sun 10:00-17:00" },
  "english-1-pluit-village": { url: "https://english1.co.id/school/jakarta/pluit/", text: "Mon-Fri 09:00-21:00, Sat-Sun 09:00-18:00" },
  "english-1-pondok-indah": { url: "https://english1.co.id/school/jakarta/pondok-indah/", text: "Mon-Fri 09:00-21:00, Sat 08:00-18:00, Sun 09:00-18:00" },
  "english-1-puri-indah": { url: "https://english1.co.id/school/jakarta/puri-indah/", text: "Mon-Fri 09:00-21:00, Sat-Sun 09:00-18:00" },
  "english-1-rawamangun": { url: "https://english1.co.id/school/jakarta/rawamangun/", text: "Mon-Fri 09:00-19:00, Sat 09:00-15:00, Sun closed" },
  "english-1-sawangan-depok": { url: "https://english1.co.id/school/depok/sawangan/", text: "Mon-Thu 10:00-20:00, Fri 10:00-19:30, Sat 09:00-16:00, Sun 09:00-17:00" },
  "english-1-summarecon": { url: "https://english1.co.id/school/bekasi/bekasi-summarecon/", text: "Mon-Thu 09:00-20:00, Fri 09:00-18:30, Sat-Sun 09:00-15:30" },
  "english-1-sunter": { url: "https://english1.co.id/school/jakarta/sunter/", text: "Mon-Fri 09:00-20:00, Sat 09:00-17:00, Sun 10:00-16:00" },
  "english-1-taman-yasmin": { url: "https://english1.co.id/school/bogor/bgr-yasmin/", text: "Mon-Fri 09:00-21:00, Sat 09:00-19:00, Sun 09:00-18:00" },
  "english-1-tamini-square": { url: "https://english1.co.id/school/jakarta/taman-mini/", text: "Mon-Thu 10:00-20:00, Fri 10:00-19:30, Sat-Sun 10:00-17:00" },
  "english-1-tangcity-tangerang": { url: "https://english1.co.id/school/tangerang/tangerang-city/", text: "Mon-Fri 09:00-21:00, Sat 09:00-19:00, Sun 09:00-18:00" },
  "english-1-tanjung-duren": { url: "https://english1.co.id/school/jakarta/tanjung-duren/", text: "Mon-Fri 09:00-21:00, Sat-Sun 09:00-18:00" },
  "english-1-tebet": { url: "https://english1.co.id/school/jakarta/tebet/", text: "Mon-Fri 09:00-21:00, Sat-Sun 09:00-18:00" },
};

export default function enrich1225(venues: Venue[]) {
  for (const [id, page] of Object.entries(PAGES)) {
    const v = venues.find((x) => x.id === id);
    if (!v) continue;
    v.openingHours = { text: page.text, sourceUrl: page.url, checkedAt: CHECKED };
    if (!v.trialBooking) {
      v.trialBooking = {
        text: "Free trial class available at this branch, confirmed on the provider's branch page.",
        textId: "Kelas percobaan gratis tersedia di cabang ini, dikonfirmasi di halaman cabang penyedia.",
        sourceUrl: page.url,
        checkedAt: CHECKED,
      };
    }
  }
}
