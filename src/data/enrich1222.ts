// 2026-12-21 contact routes for the three pages that had none (holdout QC finding 2).
//
// Morning Nest had a verified route that the record simply did not carry: the provider's Instagram
// is @morningnestpreschool, read signed out on 2026-12-21, bio "OPEN ENROLLMENT (Aged 2-5yo)
// Montessori-inspired • English-rich environment, Pop-up Class (7mo-5yo), Bojongsari, Depok", with
// posts on 19, 19, 18 and 10 December 2026, so the three-posts-in-60-days bar is met on the profile
// itself. Identity: the bio names the same neighbourhood as the record, and the account's own
// Threads feed carries the branch WhatsApp 0823-1758-3596, which is the phone already stored here.
//
// Majiku kids and Foxybright Indonesia have no route this pass could verify, and none is invented:
//   - Majiku kids: no website, Instagram or TikTok found. A web search restricted to instagram.com
//     returns nothing for the name, and the provider's Happy Kamper page lists only Happy Kamper's
//     own support contact, not the provider's.
//   - Foxybright Indonesia: the handle foxybright_jkt that a KUYY page carries is not an Instagram
//     account (instagram.com/foxybright_jkt answers "Profile isn't available"), a domain-restricted
//     search finds no profile, and the provider's Happy Kamper page routes enquiries through the
//     Happy Kamper app rather than to the provider.
import type { Venue } from "../types/venue";

const CHECKED = "2026-12-21";

export default function enrich1222(venues: Venue[]) {
  const v = venues.find((x) => x.id === "morning-nest-preschool-bojongsari");
  if (v) {
    v.instagram = "https://www.instagram.com/morningnestpreschool/";
    v.social = { platform: "instagram", active: true, latestPost: "2026-12-19", checkedAt: CHECKED };
  }
}
