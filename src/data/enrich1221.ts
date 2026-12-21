// 2026-12-21 five I Can Read branches, joined to the inventory here rather than spread into the
// generated venues.ts (that file is over the size a hand edit can be reviewed through, and the
// 2026-12-18 additions took the same route).
//
// Runs after enrich1220 so the source swap it performs on every i-can-read- row has already landed
// for the older rows; these five are pushed after it and carry their own fields, which is why they
// are set explicitly here rather than inherited:
//   - programs: the brand set, copied from a sibling branch record (brand-level ages only),
//   - trialBooking: the provider's trial page line, same as the other I Can Read rows,
//   - social: the brand Instagram verdict already recorded for the other branches,
//   - operatingStatus: official-listed, from the finder card read on 2026-12-21.
// What stays branch-specific and comes from the record file: address, area, city, point, phone.
import type { Venue } from "../types/venue";
import { ICANREAD_1221 } from "./venues-icanread-1221";

const FINDER = "https://icanread.co.id/location/";
const TRIAL = "https://icanread.co.id/trial/";
const CHECKED = "2026-12-21";

export default function enrich1221(venues: Venue[]) {
  const sibling = venues.find((x) => x.id === "i-can-read-modernland");
  const brandPrograms = sibling ? JSON.parse(JSON.stringify(sibling.programs)) : [];

  for (const record of ICANREAD_1221) {
    if (venues.some((v) => v.id === record.id)) continue;
    const v: Venue = {
      ...JSON.parse(JSON.stringify(record)),
      programs: JSON.parse(JSON.stringify(brandPrograms)),
    };
    // A record that names its own provider page keeps it: Taman Palem is printed on the LocateUs page,
    // not on the co.id finder, and its trial line was read a day later than the other five.
    if (!v.website) v.website = FINDER;
    if (!v.sourceUrl) v.sourceUrl = FINDER;
    if (!v.trialBooking) {
      v.trialBooking = {
        text: "Free placement test and trial class, booked through the provider's form for the nearest centre.",
        textId: "Tes penempatan dan kelas percobaan gratis, didaftarkan lewat formulir penyedia untuk cabang terdekat.",
        sourceUrl: TRIAL,
        checkedAt: CHECKED,
      };
    }
    v.social = { platform: "instagram", active: true, latestPost: "2026-12-15", checkedAt: "2026-12-17" };
    venues.push(v);
  }
}
