// Map home language state. The home is a single route; the shareLang query
// param (also written by place pages and compare) selects English or
// Indonesian. The choice persists in localStorage so returning visitors keep
// their language.
import { useSyncExternalStore } from "react";

export type HomeLang = "en" | "id";

const STORAGE_KEY = "map-explora-home-lang";

export function readHomeLang(search: string): HomeLang {
  if (typeof window === "undefined") return "en";
  const param = new URLSearchParams(search).get("shareLang");
  if (param === "id" || param === "en") return param;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "id" ? "id" : "en";
  } catch {
    return "en";
  }
}

export function persistHomeLang(lang: HomeLang) {
  try { window.localStorage.setItem(STORAGE_KEY, lang); } catch { /* storage blocked */ }
}

// Every user-visible string on the map home chrome, keyed once so both
// languages stay in sync. Data-driven names (brands, areas, categories) stay
// as recorded.
const STRINGS = {
  loading: ["Loading the map...", "Memuat peta..."],
  loadingMap: ["Loading map. You can browse the place list.", "Memuat peta. Kamu bisa telusuri daftar tempat."],
  mapError: ["Map could not load. You can still browse places and open Directions.", "Peta tidak bisa dimuat. Kamu tetap bisa telusuri tempat dan buka Rute."],
  homeTitle: ["Map Explora - Under-5 baby, toddler and preschool classes in Jakarta and Jabodetabek", "Map Explora - Kelas bayi, balita dan prasekolah di Jakarta dan Jabodetabek"],
  useLocation: ["Use my location", "Pakai lokasi saya"],
  centerLocation: ["Center on my location", "Pusatkan ke lokasi saya"],
  guidesMenu: ["Guides and information", "Panduan dan informasi"],
  helpMenuNav: ["Additional information", "Informasi tambahan"],
  classGuides: ["Class guides", "Panduan kelas"],
  sourcesData: ["Sources and public data", "Sumber dan data publik"],
  contact: ["Contact", "Kontak"],
  showSidebar: ["Show sidebar", "Tampilkan panel"],
  hideSidebar: ["Hide sidebar", "Sembunyikan panel"],
  setAge: ["Set your child's age", "Atur usia anak"],
  age: ["Age", "Usia"],
  list: ["List", "Daftar"],
  place: ["place", "tempat"],
  places: ["places", "tempat"],
  underFive: ["Under 5", "Di bawah 5 tahun"],
  locatingSr: ["Finding your location...", "Mencari lokasimu..."],
  locationAvail: ["Location available", "Lokasi tersedia"],
  anyAge: ["Any age", "Semua usia"],
  mapLabel: ["Map", "Peta"],
  search: ["Search class, brand, area, or street", "Cari kelas, merek, area, atau jalan"],
  whatCost: ["What classes cost", "Biaya kelas"],
  allAreas: ["All areas", "Semua area"],
  allActivities: ["All activities", "Semua aktivitas"],
  childAge: ["Child age range", "Rentang usia anak"],
  unclassified: ["Jabodetabek (unclassified)", "Jabodetabek (belum terklasifikasi)"],
  noMatch: ["No places match your active filters.", "Tidak ada tempat yang cocok dengan filter aktif."],
  noAgeMatch: ["No places match this age here. Try a wider age or area.", "Tidak ada tempat untuk usia ini di sini. Coba rentang usia atau area lain."],
  datasetSoon: ["The class dataset is being verified and will appear here soon.", "Data kelas sedang diverifikasi dan akan segera tampil di sini."],
  noAgeOverlap: ["No confirmed age overlap yet", "Belum ada irisan usia terkonfirmasi"],
  verifiedAges: ["Verified ages", "Usia terkonfirmasi"],
  ageOverlap: ["Age overlap", "Usia cocok"],
  checkAge: ["Check age", "Cek usia"],
  call: ["Call", "Telepon"],
  share: ["Share", "Bagikan"],
  directions: ["Directions", "Rute"],
  directionsMaps: ["Directions in Google Maps", "Rute di Google Maps"],
  searchMaps: ["Search in Google Maps", "Cari di Google Maps"],
  backToMap: ["Back to map", "Kembali ke peta"],
  closeList: ["Close list and return to map", "Tutup daftar dan kembali ke peta"],
  closePlace: ["Close place and return to map", "Tutup tempat dan kembali ke peta"],
  browseViews: ["Browse views", "Pilih tampilan"],
  placeActions: ["Place actions", "Aksi tempat"],
  placesFilters: ["Under-5 class places and filters", "Tempat kelas usia dini dan filter"],
  findNear: ["Find classes near you", "Temukan kelas di dekatmu"],
  locating: ["Finding your location...", "Mencari lokasimu..."],
  locationOn: ["Location available", "Lokasi tersedia"],
  dismissNotice: ["Dismiss location notice", "Tutup pemberitahuan lokasi"],
  askBranches: ["Ask these branches directly", "Tanya langsung ke cabang ini"],
  ageNotConfirmed: ["Age not confirmed, check with the branch", "Usia belum terkonfirmasi, cek ke cabang"],
  callVenue: ["Call", "Telepon"],
  intro: ["Baby and toddler classes in Jabodetabek, for ages 0 to 4.", "Kelas bayi dan balita di Jabodetabek, untuk usia 0 sampai 4 tahun."],
  langSwitch: ["Language", "Bahasa"],
} as const;

export type HomeStringKey = keyof typeof STRINGS;

export function homeText(lang: HomeLang, key: HomeStringKey): string {
  return STRINGS[key][lang === "id" ? 1 : 0];
}


// Language store. The language is external state (URL param, localStorage),
// so components subscribe to it instead of copying it into an effect.
const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("popstate", cb);
  return () => { listeners.delete(cb); window.removeEventListener("popstate", cb); };
}

export function useHomeLang(): HomeLang {
  return useSyncExternalStore(
    subscribe,
    () => readHomeLang(window.location.search),
    () => "en" as HomeLang,
  );
}

export function syncHtmlLang(lang: HomeLang) {
  document.documentElement.lang = lang;
}

export function setHomeLang(lang: HomeLang) {
  persistHomeLang(lang);
  const url = new URL(window.location.href);
  url.searchParams.set("shareLang", lang);
  window.history.replaceState(window.history.state, "", url);
  syncHtmlLang(lang);
  listeners.forEach((cb) => cb());
}

export { localizeAge, BAND_STAGE_ID } from "./ageLocalize";
