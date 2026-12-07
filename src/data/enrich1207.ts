// 2026-12-07 trial/booking field, Sparks Swim (owner yes, 2026-12-07).
// The official home page sparks-swim.com lists exactly these six branches under
// Lokasi ("Pilih cabang terdekat & jadwalkan Free Trial"), and its FAQ covers free trial
// sessions (read 2026-12-07). The line is brand-wide and says only that. No booking
// link or phone number was found on the page, so none is stated.
import type { Venue } from "../types/venue";

const IDS = [
  "sparks-swim-karawaci",
  "sparks-swim-bintaro-utown",
  "sparks-swim-pamulang",
  "sparks-swim-kalimalang",
  "sparks-swim-harapan-indah",
  "sparks-swim-taman-palem",
];

export default function enrich1207(venues: Venue[]) {
  for (const id of IDS) {
    const v = venues.find((x) => x.id === id);
    if (v)
      v.trialBooking = {
        text: "Official site offers a free trial class at its listed branches.",
        textId: "Situs resmi menyediakan kelas coba gratis di cabang yang tercantum.",
        sourceUrl: "https://sparks-swim.com/",
        checkedAt: "2026-12-07",
      };
  }
}
