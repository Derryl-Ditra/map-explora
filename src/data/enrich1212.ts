// 2026-12-13 GymnAdemics FAQ (gymnademics.id/id/, read 2026-12-13).
// The site is the provider's own site and serves all three centres in the data (Bintaro, Jakarta
// Selatan, Gading Serpong). Its FAQ answers the trial question as a provider rule:
//   "Kami menyediakan Trial Class ... setiap anak yang ingin menjadi member wajib mengikuti Trial
//    Class ini ... Trial Class berlaku selama 2 minggu, dengan 5 kali kedatangan dilakukan pada
//    hari yang berbeda (Selasa sampai Sabtu di setiap minggu)"
//   "Orang tua atau pendamping juga diwajibkan untuk menemani anak selama Trial Class berlangsung."
// The wording says "at this provider" because the FAQ is brand-level, not a per-centre schedule;
// a trial here is mandatory rather than a free extra.
import type { Venue } from "../types/venue";

const FAQ_URL = "https://gymnademics.id/id/";
const CHECKED = "2026-12-13";

export default function enrich1212(venues: Venue[]) {
  for (const v of venues) {
    if (v.chain !== "GymnAdemics") continue;
    if (v.trialBooking) continue;
    v.trialBooking = {
      text: "Trial class is required before joining at this provider: two weeks with five visits on different days, Tuesday to Saturday. A parent or carer must stay for the trial.",
      textId: "Kelas trial wajib sebelum bergabung di penyedia ini: dua minggu dengan lima kunjungan di hari berbeda, Selasa sampai Sabtu. Orang tua atau pendamping wajib menemani selama kelas trial.",
      sourceUrl: FAQ_URL,
      checkedAt: CHECKED,
    };
  }
}
