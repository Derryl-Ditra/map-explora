// Six more I Can Read branches added on the owner's rule: a new venue needs a precise street address
// printed by the provider, or a Google Maps listing that clearly matches the branch. Each of these six
// has both:
//   - the provider prints the branch card, with the street address, block or unit number, kelurahan,
//     kecamatan and postcode, and the branch WhatsApp number (read 2026-12-21; Taman Palem 2026-12-22);
//   - a Google Maps listing matches that card: the listing phone is the card's WhatsApp on four of the
//     six (Pondok Indah, Pantai Indah Kapuk, Harapan Indah, Bogor), the address is word for word the
//     card's (Greenville), and both the address and the landline match (Taman Palem).
// The point is the Maps place pin, so coordinateSource is "maps-pin", not a geocode.
//
// Which provider page carries the card: the co.id finder, for all six. Read on 2026-12-22 its list
// runs to 10 pages and 58 branch cards, page 10 being the last (page 11 is a 404). Taman Palem is on
// page 10, and Sunter and Taman Mini are in the same list, so the finder carries every branch these
// records cover. If the rendered list looks short, count the endpoint behind "Muat Lebih Banyak"
// (wp-admin/admin-ajax.php?action=load_more_locations&posts_per_page=200), which returns the same 58
// cards in one response. The provider's older LocateUs page (icanread.asia/indonesia/english/LocateUs)
// also prints a card for every branch, with address, landline, WhatsApp and email.
//
// Two traps found while matching, both worth knowing before a future re-check:
//   - Google carries a SECOND listing for "I CAN READ Pondok Indah" (Ruko Taman Hijau Baru No.1F)
//     and for "I Can Read Bogor" (Jl. Raya Pajajaran No.67), both marked permanently closed. The
//     live listing for each is the one whose phone equals the provider's card, and those are the
//     ones used here. A search that picks the closed duplicate would be wrong.
//   - The rendered finder list can look short. A read on 2026-12-22 that clicked "Muat Lebih Banyak"
//     stopped at 54 distinct cards, with four cards repeated, and never showed Taman Palem, Sunter or
//     Taman Mini, which is what a wrong "the finder does not carry it" note was written from. The
//     paginated pages (/location/page/10/ is the last) and the endpoint behind that button both carry
//     all 58, Taman Palem among them. Count the endpoint before concluding a card is missing.
//
// What is carried over from the existing I Can Read records: the brand programmes and their
// brand-level ages, the brand Instagram handle and the trial line. What is branch-specific here:
// the address, the area and city, the point and the branch WhatsApp number.
import type { Venue } from "../types/venue";

export type ICanReadBranchRecord = Omit<Venue, "programs">;

export const ICANREAD_1221: ICanReadBranchRecord[] = [
 {
  "id": "i-can-read-pondok-indah",
  "chain": "I Can Read",
  "branchName": "Pondok Indah",
  "categories": [
   "English & Language",
   "Literacy"
  ],
  "address": "Ruko Plaza 5 Pondok Indah Blok C No.3, Jl. Margaguna Raya, RT.4/RW.11, Gandaria Utara, Jakarta Selatan 12410",
  "area": "Jakarta Selatan",
  "city": "Jakarta Selatan",
  "lat": -6.2629672,
  "lng": 106.786954,
  "coordinateSource": "maps-pin",
  "website": "https://icanread.co.id/location/",
  "instagram": "https://www.instagram.com/icanread_indonesia/",
  "sourceUrl": "https://icanread.co.id/location/",
  "lastCheckedAt": "2026-12-21",
  "fitStatus": "official-chain-program",
  "notes": "Provider finder card read 2026-12-21: Ruko Plaza 5 Pondok Indah Blok C no.3, Jl. Margaguna Raya, RT4/RW11, Gandaria Utara, Jakarta Selatan 12410, WhatsApp +62818118030. The Google Maps listing (5.0, 169 reviews) carries the same address and the same phone, so the point is that listing's pin. Google also lists a separate, permanently closed I CAN READ Pondok Indah at Ruko Taman Hijau Baru No.1F; this record is the live listing, not that one. Discovery ages 2.5-7 years are brand-level, not branch-confirmed. Prices and schedules not verified.",
  "operatingStatus": {
   "state": "official-listed",
   "source": "https://icanread.co.id/location/",
   "checkedAt": "2026-12-21"
  },
  "phone": "+62818118030"
 },
 {
  "id": "i-can-read-pantai-indah-kapuk",
  "chain": "I Can Read",
  "branchName": "Pantai Indah Kapuk",
  "categories": [
   "English & Language",
   "Literacy"
  ],
  "address": "Rukan Eksklusif Blok I No.29, Bukit Golf Mediterania, Jl. Marina Raya Pantai, Jakarta Utara 14470",
  "area": "Jakarta Utara",
  "city": "Jakarta Utara",
  "lat": -6.1121246,
  "lng": 106.7452014,
  "coordinateSource": "maps-pin",
  "website": "https://icanread.co.id/location/",
  "instagram": "https://www.instagram.com/icanread_indonesia/",
  "sourceUrl": "https://icanread.co.id/location/",
  "lastCheckedAt": "2026-12-21",
  "fitStatus": "official-chain-program",
  "notes": "Provider finder card read 2026-12-21: Rukan Ekslusif Blok I. 29, Bukit Golf Mediterania, Jl. Marina Raya Pantai, Jakarta Utara 14470, WhatsApp +6285286025001. The Google Maps listing (4.8, 85 reviews) at VPQW+53 Kamal Muara, Penjaringan carries the same phone, so the point is that listing's pin. The finder also lists a separate Pantai Indah Kapuk 2 branch in Kabupaten Tangerang; this record is the Jakarta Utara branch. Discovery ages 2.5-7 years are brand-level, not branch-confirmed. Prices and schedules not verified.",
  "operatingStatus": {
   "state": "official-listed",
   "source": "https://icanread.co.id/location/",
   "checkedAt": "2026-12-21"
  },
  "phone": "+6285286025001"
 },
 {
  "id": "i-can-read-greenville",
  "chain": "I Can Read",
  "branchName": "Greenville",
  "categories": [
   "English & Language",
   "Literacy"
  ],
  "address": "Jl. Mangga Raya No.18 B Blok Y, Duri Kepa, Kec. Kebon Jeruk, Jakarta Barat 11510",
  "area": "Jakarta Barat",
  "city": "Jakarta Barat",
  "lat": -6.1727606,
  "lng": 106.7768893,
  "coordinateSource": "maps-pin",
  "website": "https://icanread.co.id/location/",
  "instagram": "https://www.instagram.com/icanread_indonesia/",
  "sourceUrl": "https://icanread.co.id/location/",
  "lastCheckedAt": "2026-12-21",
  "fitStatus": "official-chain-program",
  "notes": "Provider finder card read 2026-12-21: Jl. Mangga Raya No.18 B Blok Y, Duri Kepa, Kec. Kb. Jeruk, Jakarta Barat 11510, WhatsApp +6281807080915. The Google Maps listing (4.9, 62 reviews) at RQGG+VQ Duri Kepa carries the address word for word and lists icanread.co.id as its site, so the point is that listing's pin; the listing's phone +62 21 50860766 is a centre landline, not the card's WhatsApp. Discovery ages 2.5-7 years are brand-level, not branch-confirmed. Prices and schedules not verified.",
  "operatingStatus": {
   "state": "official-listed",
   "source": "https://icanread.co.id/location/",
   "checkedAt": "2026-12-21"
  },
  "phone": "+6281807080915"
 },
 {
  "id": "i-can-read-harapan-indah",
  "chain": "I Can Read",
  "branchName": "Harapan Indah",
  "categories": [
   "English & Language",
   "Literacy"
  ],
  "address": "Ruko Commercial Park, Jl. Taman Harapan Indah Blok CP 2-1 No.21-22, Kec. Tarumajaya, Kabupaten Bekasi, Jawa Barat 17214",
  "area": "Kabupaten Bekasi",
  "city": "Kabupaten Bekasi",
  "lat": -6.1680578,
  "lng": 106.9760354,
  "coordinateSource": "maps-pin",
  "website": "https://icanread.co.id/location/",
  "instagram": "https://www.instagram.com/icanread_indonesia/",
  "sourceUrl": "https://icanread.co.id/location/",
  "lastCheckedAt": "2026-12-21",
  "fitStatus": "official-chain-program",
  "notes": "Provider finder card read 2026-12-21: Ruko Commercial Park, Jl. Taman Harapan Indah, Blok CP 2-1, No. 21-22, Kec. Tarumajaya, Kabupaten Bekasi, Jawa Barat 17214, WhatsApp +6281382197123. The Google Maps listing (4.9, 100 reviews) at RXJG+QC Pusaka Rakyat carries the same phone and the same block and unit, so the point is that listing's pin. Discovery ages 2.5-7 years are brand-level, not branch-confirmed. Prices and schedules not verified.",
  "operatingStatus": {
   "state": "official-listed",
   "source": "https://icanread.co.id/location/",
   "checkedAt": "2026-12-21"
  },
  "phone": "+6281382197123"
 },
 {
  "id": "i-can-read-bogor",
  "chain": "I Can Read",
  "branchName": "Bogor",
  "categories": [
   "English & Language",
   "Literacy"
  ],
  "address": "Jl. Pandu Raya No.67, RT.02/RW.04, Tegal Gundil, Bogor Utara, Kota Bogor, Jawa Barat 16143",
  "area": "Bogor",
  "city": "Bogor",
  "lat": -6.5848867,
  "lng": 106.8170529,
  "coordinateSource": "maps-pin",
  "website": "https://icanread.co.id/location/",
  "instagram": "https://www.instagram.com/icanread_indonesia/",
  "sourceUrl": "https://icanread.co.id/location/",
  "lastCheckedAt": "2026-12-21",
  "fitStatus": "official-chain-program",
  "notes": "Provider finder card read 2026-12-21: Jl. Pandu Raya No. 67 RT.02/RW.04, Tegal Gundil, Bogor Utara, Kota Bogor, Jawa Barat 16143, WhatsApp +6281230006263. The Google Maps listing (4.9, 97 reviews) at Achmad Adnawijaya St No.67, RT.02/RW.04 carries the same phone, number, RT/RW and kelurahan, so the point is that listing's pin; Google labels the stretch by the main road name. Google also lists a separate, permanently closed I Can Read Bogor at Jl. Raya Pajajaran No.67; this record is the live listing, not that one. Discovery ages 2.5-7 years are brand-level, not branch-confirmed. Prices and schedules not verified.",
  "operatingStatus": {
   "state": "official-listed",
   "source": "https://icanread.co.id/location/",
   "checkedAt": "2026-12-21"
  },
  "phone": "+6281230006263"
 },
 {
  "id": "i-can-read-taman-palem",
  "chain": "I Can Read",
  "branchName": "Taman Palem",
  "categories": [
   "English & Language",
   "Literacy"
  ],
  "address": "Ruko Boulevard, Jl. Taman Palem Lestari Blok G2 No.11, RT.8/RW.13, Cengkareng Barat, Cengkareng, Jakarta Barat 11730",
  "area": "Jakarta Barat",
  "city": "Jakarta Barat",
  "lat": -6.1397303,
  "lng": 106.7272173,
  "coordinateSource": "maps-pin",
  "website": "https://icanread.co.id/location/",
  "instagram": "https://www.instagram.com/icanread_indonesia/",
  "sourceUrl": "https://icanread.co.id/location/",
  "lastCheckedAt": "2026-12-22",
  "fitStatus": "official-chain-program",
  "trialBooking": {
   "text": "Free placement test and trial class, booked through the provider's form for the nearest centre.",
   "textId": "Tes penempatan dan kelas percobaan gratis, didaftarkan lewat formulir penyedia untuk cabang terdekat.",
   "sourceUrl": "https://icanread.co.id/trial/",
   "checkedAt": "2026-12-22"
  },
  "notes": "Address and point from the branch's own Google Maps listing (5.0, 65 reviews), read 2026-12-22: Ruko Boulevard, Jl. Taman Palem Lestari Blok G2 No.11, RT.8/RW.13, Cengkareng Barat, Jakarta Barat 11730. The provider's finder card, read the same day on page 10 of 10, prints the same block and unit with postcode 11510, WhatsApp +6285218997107 and taman-palem@icanread.asia; the two sources disagree on the postcode and the listing's is the one used here. The card embeds the same Google place id as the listing (0x2e69f7fe315ab0e9:0x7fddd66d26bc47c9), so the listing is this branch. Discovery ages 2.5-7 years are brand-level, not branch-confirmed. Prices and schedules not verified.",
  "operatingStatus": {
   "state": "official-listed",
   "source": "https://icanread.co.id/location/",
   "checkedAt": "2026-12-22"
  },
  "reviews": {
   "rating": 5.0,
   "reviewCount": 65,
   "source": "Google Maps",
   "sourceUrl": "https://www.google.com/maps/place/I+CAN+READ+Taman+Palem/@-6.1397303,106.7272173,17z/data=!4m6!3m5!1s0x2e69f7fe315ab0e9:0x7fddd66d26bc47c9!8m2!3d-6.1397303!4d106.7272173!16s%2Fg%2F11g6jqrzjx",
   "checkedAt": "2026-12-22",
   "praiseThemes": [],
   "complaintThemes": []
  },
  "phone": "+6285218997107"
 }
];
