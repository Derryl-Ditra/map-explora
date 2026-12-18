// 2026-12-18 Kalimalang upgrade. A row with this id already existed with no branch address and the
// state "maps-listed", so it was not in publicInventory. The provider's finder prints this branch's
// address (Jl. Pahlawan Revolusi No.11B, RT.9/RW.7, Pondok Bambu, Kec. Duren Sawit, Jakarta Timur
// 13430) and the geocode of that address lands on the same street and postcode, so the row becomes a
// listed branch in place. Adding a second record for the same branch would have duplicated the id.
import type { Venue } from "../types/venue";

const ID = "i-can-read-kalimalang";
const ADDRESS =
  "Jl. Pahlawan Revolusi No.11B, RT.9/RW.7, Pondok Bambu, Kec. Duren Sawit, Kota Jakarta Timur, Daerah Khusus Ibukota Jakarta 13430, Indonesia";

export default function enrich1220(venues: Venue[]) {
  const v = venues.find((x) => x.id === ID);
  if (!v) return;
  // The placeholder row carried no programmes. The I Can Read programmes are brand data, identical
  // for every branch, so they come from a sibling record rather than being invented here.
  const sibling = venues.find((x) => x.id === "i-can-read-modernland");
  if (sibling) v.programs = JSON.parse(JSON.stringify(sibling.programs));
  v.branchName = "Kalimalang";
  v.address = ADDRESS;
  v.area = "Jakarta Timur";
  v.city = "Jakarta Timur";
  v.lat = -6.2453688;
  v.lng = 106.9048758;
  v.coordinateSource = "provider-address";
  v.phone = "+6281908911101";
  delete v.phoneScope;
  v.operatingStatus = {
    state: "official-listed",
    source: "https://icanread.co.id/location/",
    checkedAt: "2026-12-18",
  };
  v.lastCheckedAt = "2026-12-18";
  v.notes = `Official finder lists this branch at ${ADDRESS.split(",")[0]}. Address read on the provider finder 2026-12-18; point geocoded from that address the same day. Discovery ages 2.5-7 years are brand-level, not branch-confirmed. Source: https://icanread.co.id/program/discovery/ Prices and schedules not verified.`;
}
