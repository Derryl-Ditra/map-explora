// 2026-12-18 five I Can Read branches, added on the owner's rule: a new venue needs a precise street
// address printed by the provider, or a Google Maps listing that clearly matches the branch. Each of
// these five has the first: the provider's finder prints a street address, block or unit number,
// kelurahan, kecamatan and postcode for the branch, and the point is geocoded from that printed
// address (coordinateSource "provider-address"). The geocode was checked against the address: same
// street and postcode for all five.
//
// Why the records are pushed here rather than spread into venues.ts: venues.ts is the generated
// dataset file and it is over the size a hand edit can be reviewed through, so the records live in
// venues-icanread-1218.ts and join the inventory here, at the end of the overlay chain. The push
// happens after enrich1216-1219 have run, so this file also carries the fields those overlays would
// have set for a record that existed earlier: the finder website, the trial line from the provider's
// trial page, and the brand Instagram verdict already recorded for the other I Can Read branches.
//
// Kalimalang is the fifth branch. A row with that id already existed with no branch address and the
// state "maps-listed", so it was not in publicInventory; it is upgraded in place rather than added
// again, because a second record would duplicate the id.
//
// What is branch-specific here: the address, area and city, the point, and the branch WhatsApp
// number the finder prints. What is brand data: the programmes and their brand-level ages, which
// come from a sibling record, the finder URL, the trial line, and the Instagram handle.
import type { Venue } from "../types/venue";
import { ICANREAD_1218 } from "./venues-icanread-1218";

const KALIMALANG_ID = "i-can-read-kalimalang";
const KALIMALANG_ADDRESS =
  "Jl. Pahlawan Revolusi No.11B, RT.9/RW.7, Pondok Bambu, Kec. Duren Sawit, Kota Jakarta Timur, Daerah Khusus Ibukota Jakarta 13430, Indonesia";
const FINDER = "https://icanread.co.id/location/";
const TRIAL = "https://icanread.co.id/trial/";
const CHECKED = "2026-12-18";
const CHECKED_SWAP = "2026-12-21";

const notesFor = (address: string) =>
  `Official finder lists this branch at ${address.split(",")[0]}. Address read on the provider finder 2026-12-18; point geocoded from that address the same day. Discovery ages 2.5-7 years are brand-level, not branch-confirmed. Source: https://icanread.co.id/program/discovery/ Prices and schedules not verified.`;

export default function enrich1220(venues: Venue[]) {
  const sibling = venues.find((x) => x.id === "i-can-read-modernland");
  const brandPrograms = sibling ? JSON.parse(JSON.stringify(sibling.programs)) : [];

  for (const record of ICANREAD_1218) {
    if (venues.some((v) => v.id === record.id)) continue;
    const v: Venue = { ...JSON.parse(JSON.stringify(record)) };
    v.website = FINDER;
    v.trialBooking = {
      text: "Free placement test and trial class, booked through the provider's form for the nearest centre.",
      textId: "Tes penempatan dan kelas percobaan gratis, didaftarkan lewat formulir penyedia untuk cabang terdekat.",
      sourceUrl: TRIAL,
      checkedAt: CHECKED,
    };
    v.programs = JSON.parse(JSON.stringify(brandPrograms));
    v.social = { platform: "instagram", active: true, latestPost: "2026-12-15", checkedAt: "2026-12-17" };
    venues.push(v);
  }

  // 2026-12-21 source swap for the whole brand. Every I Can Read row pointed its operating status at
  // icanread.asia/indonesia/english/LocateUs, which returns 200 but only a contact form and the words
  // "LOCATE US": no branch list, nothing a reader can check, which is why all 24 public branches sat
  // at "unclear". The finder at icanread.co.id/location/ renders each branch card with its address and
  // contact route and carries no closure notice, so it is the source the checker should read. Only the
  // source changes here; the state stays whatever the checker's report says it is.
  for (const v of venues) {
    if (!v.id.startsWith("i-can-read-")) continue;
    if (!v.operatingStatus) continue;
    v.operatingStatus = { ...v.operatingStatus, source: FINDER, checkedAt: CHECKED_SWAP };
  }

  const k = venues.find((x) => x.id === KALIMALANG_ID);
  if (k) {
    k.branchName = "Kalimalang";
    k.address = KALIMALANG_ADDRESS;
    k.area = "Jakarta Timur";
    k.city = "Jakarta Timur";
    k.lat = -6.2453688;
    k.lng = 106.9048758;
    k.coordinateSource = "provider-address";
    k.phone = "+6281908911101";
    delete k.phoneScope;
    k.website = FINDER;
    k.trialBooking = {
      text: "Free placement test and trial class, booked through the provider's form for the nearest centre.",
      textId: "Tes penempatan dan kelas percobaan gratis, didaftarkan lewat formulir penyedia untuk cabang terdekat.",
      sourceUrl: TRIAL,
      checkedAt: CHECKED,
    };
    // The placeholder row carried one programme; the sibling rows carry the full brand set. Add the
    // brand programmes it is missing rather than replacing what the row already records.
    const have = new Set((k.programs || []).map((p) => p.name));
    const missing = brandPrograms.filter((p: { name: string }) => !have.has(p.name));
    k.programs = [...(k.programs || []), ...JSON.parse(JSON.stringify(missing))];
    k.social = { platform: "instagram", active: true, latestPost: "2026-12-15", checkedAt: "2026-12-17" };
    k.operatingStatus = { state: "official-listed", source: FINDER, checkedAt: CHECKED };
    k.lastCheckedAt = CHECKED;
    k.notes = notesFor(KALIMALANG_ADDRESS);
  }
}
