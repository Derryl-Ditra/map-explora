// 2026-12-14 SMARTKIDZ Kelapa Gading branch page (smartkidz.co.id/cabang/kelapa-gading, read
// 2026-12-14). The page is this branch's own page and its address matches the venue record
// (Jl. Raya Kelapa Hybrida PF 18 No.11, Pegangsaan Dua, Kelapa Gading 14240).
// Under "Program untuk si kecil" it lists one program: "Preschool 2-3 Tahun".
// The venue already carried a partner listing (Happy Kamper) claiming 24-144 months for a
// catch-all "Smart Kidz kids classes" row; that row is left exactly as stored, and the official
// branch page is recorded as its own program so the confirmed age range comes from the provider.
import type { Venue } from "../types/venue";

const BRANCH_URL = "https://smartkidz.co.id/cabang/kelapa-gading";
const CHECKED = "2026-12-14";

export default function enrich1213(venues: Venue[]) {
  for (const v of venues) {
    if (v.id !== "smartkidz-kelapa-gading") continue;
    if (v.programs.some((p) => p.age.providerAgeUrl === BRANCH_URL)) continue;
    v.programs = [
      ...v.programs,
      {
        name: "Preschool",
        offering: "offered",
        age: {
          minMonths: 24,
          maxMonths: 36,
          level: "branch",
          verification: "provider-confirmed",
          providerAgeUrl: BRANCH_URL,
          sourceCheckedAt: CHECKED,
        },
      },
    ];
  }
}
