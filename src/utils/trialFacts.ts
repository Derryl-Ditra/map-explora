import type { Venue } from "@/types/venue";

type Lang = "en" | "id";
const idr = new Intl.NumberFormat("id-ID");

// One trial-fact rule shared by the sheet tile, compare and /for/free-trials
// (2026-12-06): the source-backed trialBooking field first (structured,
// dated), else a cardNote that itself mentions a trial (shown whole, as
// stored), or a priceListings row whose own label says it is a trial. Trial
// terms are never inferred from anything else.
export type TrialFact = { text: string; date: string | null; sourceUrl?: string };
export function trialFacts(v: Venue, lang: Lang): TrialFact[] {
  const facts: TrialFact[] = [];
  if (v.trialBooking)
    facts.push({ text: lang === "id" && v.trialBooking.textId ? v.trialBooking.textId : v.trialBooking.text, date: v.trialBooking.checkedAt ?? null, sourceUrl: v.trialBooking.sourceUrl });
  if (v.cardNote && (v.trialBooking || /trial/i.test(v.cardNote)))
    facts.push({ text: v.cardNote, date: v.cardNoteDate ?? v.lastCheckedAt ?? null, sourceUrl: v.cardNoteSource });
  for (const p of v.priceListings ?? [])
    if (/trial/i.test(p.label))
      facts.push({ text: `${p.label}: Rp${idr.format(p.amountIdr)} ${p.unit} (${p.source})`, date: p.checkedAt ?? null, sourceUrl: p.sourceUrl });
  return facts;
}
