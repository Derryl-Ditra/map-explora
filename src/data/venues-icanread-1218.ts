// Four I Can Read branches added 2026-12-18 on the owner's rule: a new venue needs a precise street
// address printed by the provider, or a Google Maps listing that clearly matches the branch. Each of
// these five has the first: the provider's own finder prints a street address, block or unit number,
// kelurahan, kecamatan and postcode for the branch. The point is geocoded from that printed address
// (coordinateSource "provider-address"), and the geocode was checked against the address: same
// street and postcode for all five.
//
// What is carried over from the existing I Can Read records: the brand programmes and their
// brand-level ages, the brand Instagram handle, and the trial line, which enrich1219 sets from the
// provider's trial page for every i-can-read- row. What is branch-specific here: the address, the
// area and city, the point, and the branch WhatsApp number the finder prints.
//
// Kalimalang is not here: a row with that id already exists with no branch address, so enrich1220
// upgrades it in place rather than adding a second record for the same branch.
import type { Venue } from "../types/venue";

export const ICANREAD_1218: Venue[] = [
 {
  "id": "i-can-read-citra-2",
  "chain": "I Can Read",
  "branchName": "Citra 2",
  "categories": [
   "English & Language",
   "Literacy"
  ],
  "address": "Jl. Bedugul No.3A, RT.8/RW.12, Kalideres, Kota Jakarta Barat, Daerah Khusus Ibukota Jakarta 11840, Indonesia",
  "area": "Jakarta Barat",
  "city": "Jakarta Barat",
  "lat": -6.1522841,
  "lng": 106.7066927,
  "coordinateSource": "provider-address",
  "programs": [
   {
    "name": "Discovery",
    "category": "English & Language",
    "offering": "unknown",
    "age": {
     "minMonths": 30,
     "maxMonths": 84,
     "level": "brand",
     "verification": "provider-confirmed",
     "providerAgeUrl": "https://icanread.co.id/program/discovery/",
     "sourceCheckedAt": "2026-11-24"
    },
    "note": "Brand program age only. Confirm availability at this branch."
   },
   {
    "name": "I Can Read Discovery",
    "category": "English & Language",
    "offering": "offered",
    "age": {
     "minMonths": 30,
     "maxMonths": 83,
     "level": "brand",
     "verification": "provider-confirmed",
     "providerAgeUrl": "https://icanread.co.id/program/discovery/",
     "sourceCheckedAt": "2026-11-24",
     "bestAvailable": true,
     "bestAvailableUrl": "https://icanread.co.id/program/discovery/",
     "bestAvailableNote": "General brand data from the official I Can Read program page (Discovery 1-3, ages 2.5-7 years); no branch-level ages are published. Best available data, checked 22 Nov 2026."
    },
    "note": "Official brand program page: Discovery 1-3 for ages 2.5-7 years (brand-level; this branch has not published its own ages)."
   }
  ],
  "website": "https://icanread.co.id/location/",
  "instagram": "https://www.instagram.com/icanread_indonesia/",
  "sourceUrl": "https://icanread.co.id/location/",
  "lastCheckedAt": "2026-12-18",
  "fitStatus": "official-chain-program",
  "notes": "Official finder lists this branch at Jl. Bedugul No.3A. Address read on the provider finder 2026-12-18; point geocoded from that address the same day. Discovery ages 2.5-7 years are brand-level, not branch-confirmed. Source: https://icanread.co.id/program/discovery/ Prices and schedules not verified.",
  "operatingStatus": {
   "state": "official-listed",
   "source": "https://icanread.co.id/location/",
   "checkedAt": "2026-12-18"
  },
  "phone": "+6281389151805",
  "trialBooking": {
   "text": "Free placement test and trial class, booked through the provider's form for the nearest centre.",
   "textId": "Tes penempatan dan kelas percobaan gratis, didaftarkan lewat formulir penyedia untuk cabang terdekat.",
   "sourceUrl": "https://icanread.co.id/trial/",
   "checkedAt": "2026-12-18"
  }
 },
 {
  "id": "i-can-read-kota-wisata",
  "chain": "I Can Read",
  "branchName": "Kota Wisata",
  "categories": [
   "English & Language",
   "Literacy"
  ],
  "address": "Kota Wisata, Ruko Madison Square, Jl. Raya Kota Wisata No.8 Blok SHC 1, Ciangsana, Kec. Gunung Putri, Kabupaten Bogor, Jawa Barat 16968, Indonesia",
  "area": "Kabupaten Bogor",
  "city": "Kabupaten Bogor",
  "lat": -6.3691376,
  "lng": 106.9592739,
  "coordinateSource": "provider-address",
  "programs": [
   {
    "name": "Discovery",
    "category": "English & Language",
    "offering": "unknown",
    "age": {
     "minMonths": 30,
     "maxMonths": 84,
     "level": "brand",
     "verification": "provider-confirmed",
     "providerAgeUrl": "https://icanread.co.id/program/discovery/",
     "sourceCheckedAt": "2026-11-24"
    },
    "note": "Brand program age only. Confirm availability at this branch."
   },
   {
    "name": "I Can Read Discovery",
    "category": "English & Language",
    "offering": "offered",
    "age": {
     "minMonths": 30,
     "maxMonths": 83,
     "level": "brand",
     "verification": "provider-confirmed",
     "providerAgeUrl": "https://icanread.co.id/program/discovery/",
     "sourceCheckedAt": "2026-11-24",
     "bestAvailable": true,
     "bestAvailableUrl": "https://icanread.co.id/program/discovery/",
     "bestAvailableNote": "General brand data from the official I Can Read program page (Discovery 1-3, ages 2.5-7 years); no branch-level ages are published. Best available data, checked 22 Nov 2026."
    },
    "note": "Official brand program page: Discovery 1-3 for ages 2.5-7 years (brand-level; this branch has not published its own ages)."
   }
  ],
  "website": "https://icanread.co.id/location/",
  "instagram": "https://www.instagram.com/icanread_indonesia/",
  "sourceUrl": "https://icanread.co.id/location/",
  "lastCheckedAt": "2026-12-18",
  "fitStatus": "official-chain-program",
  "notes": "Official finder lists this branch at Kota Wisata. Address read on the provider finder 2026-12-18; point geocoded from that address the same day. Discovery ages 2.5-7 years are brand-level, not branch-confirmed. Source: https://icanread.co.id/program/discovery/ Prices and schedules not verified.",
  "operatingStatus": {
   "state": "official-listed",
   "source": "https://icanread.co.id/location/",
   "checkedAt": "2026-12-18"
  },
  "phone": "+628170086888",
  "trialBooking": {
   "text": "Free placement test and trial class, booked through the provider's form for the nearest centre.",
   "textId": "Tes penempatan dan kelas percobaan gratis, didaftarkan lewat formulir penyedia untuk cabang terdekat.",
   "sourceUrl": "https://icanread.co.id/trial/",
   "checkedAt": "2026-12-18"
  }
 },
 {
  "id": "i-can-read-sentul-city",
  "chain": "I Can Read",
  "branchName": "Sentul City",
  "categories": [
   "English & Language",
   "Literacy"
  ],
  "address": "Jl. Plaza Niaga II Blok G73, Citaringgul, Kec. Babakan Madang, Kabupaten Bogor, Jawa Barat 16810, Indonesia",
  "area": "Kabupaten Bogor",
  "city": "Kabupaten Bogor",
  "lat": -6.5712652,
  "lng": 106.8617387,
  "coordinateSource": "provider-address",
  "programs": [
   {
    "name": "Discovery",
    "category": "English & Language",
    "offering": "unknown",
    "age": {
     "minMonths": 30,
     "maxMonths": 84,
     "level": "brand",
     "verification": "provider-confirmed",
     "providerAgeUrl": "https://icanread.co.id/program/discovery/",
     "sourceCheckedAt": "2026-11-24"
    },
    "note": "Brand program age only. Confirm availability at this branch."
   },
   {
    "name": "I Can Read Discovery",
    "category": "English & Language",
    "offering": "offered",
    "age": {
     "minMonths": 30,
     "maxMonths": 83,
     "level": "brand",
     "verification": "provider-confirmed",
     "providerAgeUrl": "https://icanread.co.id/program/discovery/",
     "sourceCheckedAt": "2026-11-24",
     "bestAvailable": true,
     "bestAvailableUrl": "https://icanread.co.id/program/discovery/",
     "bestAvailableNote": "General brand data from the official I Can Read program page (Discovery 1-3, ages 2.5-7 years); no branch-level ages are published. Best available data, checked 22 Nov 2026."
    },
    "note": "Official brand program page: Discovery 1-3 for ages 2.5-7 years (brand-level; this branch has not published its own ages)."
   }
  ],
  "website": "https://icanread.co.id/location/",
  "instagram": "https://www.instagram.com/icanread_indonesia/",
  "sourceUrl": "https://icanread.co.id/location/",
  "lastCheckedAt": "2026-12-18",
  "fitStatus": "official-chain-program",
  "notes": "Official finder lists this branch at Jl. Plaza Niaga II Blok G73. Address read on the provider finder 2026-12-18; point geocoded from that address the same day. Discovery ages 2.5-7 years are brand-level, not branch-confirmed. Source: https://icanread.co.id/program/discovery/ Prices and schedules not verified.",
  "operatingStatus": {
   "state": "official-listed",
   "source": "https://icanread.co.id/location/",
   "checkedAt": "2026-12-18"
  },
  "phone": "+6285882320299",
  "trialBooking": {
   "text": "Free placement test and trial class, booked through the provider's form for the nearest centre.",
   "textId": "Tes penempatan dan kelas percobaan gratis, didaftarkan lewat formulir penyedia untuk cabang terdekat.",
   "sourceUrl": "https://icanread.co.id/trial/",
   "checkedAt": "2026-12-18"
  }
 },
 {
  "id": "i-can-read-taman-mini",
  "chain": "I Can Read",
  "branchName": "Taman Mini",
  "categories": [
   "English & Language",
   "Literacy"
  ],
  "address": "Jl. Raya Pondok Gede No.30, Lubang Buaya, Kec. Cipayung, Kota Jakarta Timur, Daerah Khusus Ibukota Jakarta 13810, Indonesia",
  "area": "Jakarta Timur",
  "city": "Jakarta Timur",
  "lat": -6.2889447,
  "lng": 106.8969439,
  "coordinateSource": "provider-address",
  "programs": [
   {
    "name": "Discovery",
    "category": "English & Language",
    "offering": "unknown",
    "age": {
     "minMonths": 30,
     "maxMonths": 84,
     "level": "brand",
     "verification": "provider-confirmed",
     "providerAgeUrl": "https://icanread.co.id/program/discovery/",
     "sourceCheckedAt": "2026-11-24"
    },
    "note": "Brand program age only. Confirm availability at this branch."
   },
   {
    "name": "I Can Read Discovery",
    "category": "English & Language",
    "offering": "offered",
    "age": {
     "minMonths": 30,
     "maxMonths": 83,
     "level": "brand",
     "verification": "provider-confirmed",
     "providerAgeUrl": "https://icanread.co.id/program/discovery/",
     "sourceCheckedAt": "2026-11-24",
     "bestAvailable": true,
     "bestAvailableUrl": "https://icanread.co.id/program/discovery/",
     "bestAvailableNote": "General brand data from the official I Can Read program page (Discovery 1-3, ages 2.5-7 years); no branch-level ages are published. Best available data, checked 22 Nov 2026."
    },
    "note": "Official brand program page: Discovery 1-3 for ages 2.5-7 years (brand-level; this branch has not published its own ages)."
   }
  ],
  "website": "https://icanread.co.id/location/",
  "instagram": "https://www.instagram.com/icanread_indonesia/",
  "sourceUrl": "https://icanread.co.id/location/",
  "lastCheckedAt": "2026-12-18",
  "fitStatus": "official-chain-program",
  "notes": "Official finder lists this branch at Jl. Raya Pondok Gede No.30. Address read on the provider finder 2026-12-18; point geocoded from that address the same day. Discovery ages 2.5-7 years are brand-level, not branch-confirmed. Source: https://icanread.co.id/program/discovery/ Prices and schedules not verified.",
  "operatingStatus": {
   "state": "official-listed",
   "source": "https://icanread.co.id/location/",
   "checkedAt": "2026-12-18"
  },
  "phone": "+6281255588877",
  "trialBooking": {
   "text": "Free placement test and trial class, booked through the provider's form for the nearest centre.",
   "textId": "Tes penempatan dan kelas percobaan gratis, didaftarkan lewat formulir penyedia untuk cabang terdekat.",
   "sourceUrl": "https://icanread.co.id/trial/",
   "checkedAt": "2026-12-18"
  }
 }
];
