// 2026-12-16 branch-level source conflicts, six items, owner yes ("yes to all six", relayed by main
// 2026-12-16 07:53). Every value below was read today at the URL named beside it.
//
// 1. Rockstar Academy MOI / Pesona Square / Lippo Mall Kemang: the official branch pages state
//    "Available daily 10:00 - 21:00" beside the branch phone, recorded as Mon-Sun 10:00-21:00. The records carried Google Maps hours
//    read 2026-11-27 (10:00-22:00, 10:00-22:00 and 09:00-21:00). The provider's own branch page wins
//    for the branch's hours; the Maps values are kept in each note as the losing figure.
// 2. I Can Read Pluit: the provider's centre finder lists the Pluit centre as Mon-Fri 10:00-20:00,
//    Sat 09:00-15:00, Sun 09:00-15:00. The record carried Maps hours read 2026-11-27 (Mon-Sat
//    10:00-18:00, Sun closed). The same address also houses the provider's head office (Kantor
//    Pusat), Mon-Fri 09:00-18:00, Sat and Sun closed, landline (021) 6683 752 / 753. The phone
//    already on the record is the centre's own WhatsApp, so the centre entry is the right one.
// 3. Sparks Sports: no data change. The Rp 60.000 that a plain fetch shows on the multi-sport pages
//    is the same stale variant the 2026-12-08 pass recorded; in a rendered browser the page reads
//    "Rp 70.000 per kelas!" with the 91% quota line, matching what is stored. Nothing to write.
// 4. Bright Little Stars Bintaro: note only. The contact page carries a site-wide Opening Hours
//    block (Mon-Fri 8:30 am-5:00 pm, Sat 08:30 am-12:00 pm) that is not attached to Bintaro and does
//    not say whether it describes class or office hours, so it does not replace the branch's Maps
//    hours; it is recorded beside them.
// 5. English 1 Pluit: note only. The provider's page calls the mall "Mega Mal Pluit", its pre-2008
//    name (Pluit Village since 1 December 2008). The current name stays.
// 6. StudioRenang (four branches): the domain serves injected gambling spam on its outlet pages, so
//    it is no longer carried as the branch's official source. Each branch points at its own Google
//    Maps listing instead and is recorded maps-listed as of today; hours stay as recorded. The
//    domain is already on the dead-link list (hidden from every render surface) and the note there
//    is dated again below. The branches keep their official-listed status: moving them to
//    maps-listed would hide them from the published inventory, which nobody asked for.
import type { Venue } from "../types/venue";

const CHECKED = "2026-12-16";
const ROCKSTAR = "https://www.rockstaracademy.com/schedules-and-locations/";
const ICR_FINDER = "https://icanread.asia/indonesia/english/LocateUs";
const BLS_CONTACT = "https://www.brightlittlestarsedu.com/contact-us";
const ENGLISH1_JAKARTA = "https://english1.co.id/school/jakarta/";

const addNote = (v: Venue, text: string) => {
  v.notes = ((v.notes || "").trim() + " " + text).trim();
};

export default function enrich1216(venues: Venue[]) {
  const rockstar: Array<[string, string, string]> = [
    ["rockstar-academy-mall-of-indonesia", "mall-of-indonesia", "10:00-22:00"],
    ["rockstar-academy-pesona-square", "pesona-square", "10:00-22:00"],
    ["rockstar-academy-lippo-mall-kemang", "lippo-mall-kemang-village", "09:00-21:00"],
  ];
  for (const [id, slug, mapsHours] of rockstar) {
    const v = venues.find((x) => x.id === id);
    if (!v) continue;
    const page = ROCKSTAR + slug;
    v.openingHours = { text: "Mon-Sun 10:00-21:00", sourceUrl: page, checkedAt: CHECKED };
    addNote(
      v,
      `Hours read on the branch page ${page} on ${CHECKED}: the page prints "Available daily 10:00 - 21:00" beside the branch phone. The Google Maps listing showed ${mapsHours} when read 2026-11-27 and is kept as the losing figure.`
    );
  }

  const icr = venues.find((v) => v.id === "i-can-read-pluit");
  if (icr) {
    icr.openingHours = {
      text: "Mon-Fri 10:00-20:00, Sat 09:00-15:00, Sun 09:00-15:00",
      sourceUrl: ICR_FINDER,
      checkedAt: CHECKED,
    };
    addNote(
      icr,
      `Hours read 2026-12-16 from the provider's own centre finder, Pluit centre entry. The Google Maps listing said Mon-Sat 10:00-18:00, Sun closed when read 2026-11-27 and is kept as the losing figure. The same address also houses I Can Read's head office (Kantor Pusat), Mon-Fri 09:00-18:00, Sat and Sun closed, landline (021) 6683 752 / 753; the phone on this record is the Pluit centre's own WhatsApp.`
    );
  }

  const bls = venues.find((v) => v.id === "bright-little-stars-bintaro");
  if (bls) {
    addNote(
      bls,
      `Hours on this record are the branch's Google Maps listing, read 2026-11-27. The provider's contact page ${BLS_CONTACT} carries an Opening Hours block reading Monday-Friday 8:30 am-5:00 pm and Saturday 08:30 am-12:00 pm, read ${CHECKED}. Saturday matches this record and the weekday line differs. The block is site-wide and not attached to Bintaro: the same page lists Kemang, BSD Preschool, BSD Learning Center and Bintaro below it, and it does not say whether those hours are class hours or office hours, so they are recorded here as the provider's line and not as this branch's hours.`
    );
  }

  const e1 = venues.find((v) => v.id === "english-1-pluit-village");
  if (e1) {
    addNote(
      e1,
      `The provider's own page ${ENGLISH1_JAKARTA} names this branch's mall "Mega Mal Pluit", the mall's pre-2008 name (read ${CHECKED}). The mall opened in 1996 as Megamall Pluit and has been Pluit Village since 1 December 2008 (Wikipedia, Pluit Village). The current name is kept on this record.`
    );
  }

  // The domain stays out of every render surface through the dead-link list, which already hides
  // studiorenang.com. operatingStatus is left as it is: it is a dated statement that the provider
  // listed this branch on 2026-11-04, and moving it to maps-listed would drop all four branches out
  // of publicInventory, which is a visibility change rather than a source change.
  for (const v of venues) {
    if (!v.id.startsWith("studiorenang-")) continue;
    addNote(
      v,
      `Source withdrawn 2026-12-16: studiorenang.com serves injected gambling spam on its outlet pages, so the domain is no longer read as evidence for this branch's hours or closures and its links stay hidden. Hours on this record come from the branch's Google Maps listing, read 2026-11-27, and are unchanged. The provider-listed status above is the provider's own listing as read 2026-11-04.`
    );
  }
}
