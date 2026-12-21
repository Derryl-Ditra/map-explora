// 2026-12-21 Sunter and Taman Mini: their operating status rests on their own Google Maps listing.
//
// The provider's co.id finder carries 54 distinct branch cards and does not list these two; that count
// was read end to end again on 2026-12-22 through "Muat Lebih Banyak". The provider's older LocateUs
// page (icanread.asia/indonesia/english/LocateUs) does still carry both branches, with address, landline,
// WhatsApp and email, which is the page that keeps their own branch data alive. Owner question relayed
// 2026-12-21: do they have a map location that matches the branch? Both do, read rendered that day:
//   - Sunter: "I Can Read Sunter", 5.0 (126), Jl. Sunter Permai Raya, RT.2/RW.12, Papanggo,
//     Kec. Tj. Priok 14350, phone +62 21 65300205, point -6.1323558, 106.8649088. The address and
//     the phone are the ones this record already carries, and the point matches the stored pin.
//   - Taman Mini: "I Can Read Taman Mini", 5.0 (60), Jl. Raya Pd. Gede No.30, RT.12/RW.1,
//     Lubang Buaya, Kec. Cipayung 13810, phone +62 812-5558-8877, point -6.2864882, 106.8990607.
//     The phone is the branch WhatsApp on the provider's card for this branch.
// Neither listing carries a closure label; both show hours only. So neither branch is a same-name
// coincidence, and the finder's branch list is not what decides their status.
//
// What changes here: Taman Mini's point moves to the listing's own pin. The stored point was
// geocoded from the printed address and sits about 360 m away; a listing pin beats a geocode of the
// same address, which is the same correction made for Pondok Indah on this date. Sunter's point
// already matches its listing, so it is left alone. Both records gain a note sentence so the next
// run does not re-open the question, and their openStatus rows carry the same reason.
import type { Venue } from "../types/venue";

const CHECKED = "2026-12-21";

const CLEARED_BY_MAPS =
  "Operating status rests on the branch's own Google Maps listing, read 2026-12-21: the listing's name, street address and phone all match this branch, and it carries no closure label. The provider's co.id finder branch list does not carry this branch, though the provider's LocateUs page still lists it with its own address and phone.";

export default function enrich1223(venues: Venue[]) {
  const sunter = venues.find((v) => v.id === "i-can-read-sunter");
  if (sunter) {
    sunter.notes = `${sunter.notes ? sunter.notes.trim() + " " : ""}${CLEARED_BY_MAPS}`;
  }

  const tamanMini = venues.find((v) => v.id === "i-can-read-taman-mini");
  if (tamanMini) {
    tamanMini.lat = -6.2864882;
    tamanMini.lng = 106.8990607;
    tamanMini.coordinateSource = "maps-pin";
    tamanMini.notes = `${tamanMini.notes ? tamanMini.notes.trim() + " " : ""}${CLEARED_BY_MAPS} Point taken from that listing's own pin 2026-12-21; the earlier point was geocoded from the printed address and sat about 360 m away.`;
  }
}
