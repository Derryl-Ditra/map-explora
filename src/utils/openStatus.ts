// Trading status for a branch: is the venue still operating, and when was that last read?
//
// Owner-approved field, 2026-12-14. Separate from operatingStatus, which records only where the
// branch is listed (official page or partner plus Maps evidence) and never claims the branch is
// trading today. This field answers the different question, with its own source and read date.
//
// Rules, deliberately narrow so nothing is inferred:
//   closed  - the source page carries an explicit closure label for the branch.
//   open    - the source page shows a live listing with an opening-hours block and no closure
//             label. This is the same evidence rule operatingStatus "maps-listed" already uses.
//             Absence of a closure label on its own is not enough.
//   unclear - a check ran and the page settled neither. The page keeps the standing warning that
//             a listing is not confirmation the branch is open today.
// A record with no openStatus has not been checked yet; it must not be shown as open or closed.
export type OpenState = "open" | "closed" | "unclear";
export type OpenStatus = { state: OpenState; source: string; checkedAt: string; note?: string };
type Lang = "en" | "id";

const CLOSED_MARKERS = [
  "permanently closed",
  "temporarily closed",
  "closed permanently",
  "closed until further notice",
  "no longer operating",
  "tutup permanen",
  "tutup sementara",
  "sudah tidak beroperasi",
  "tidak beroperasi lagi",
];

// An hours block is the evidence that the listing is live: an explicit hours label, or a weekday
// followed by a clock time. A weekday mentioned on its own is not enough: class schedules, blog
// posts and FAQ pages mention Monday without saying the branch is open.
const HOURS_LABEL = ["opening hours", "jam buka", "open 24 hours", "buka 24 jam", "jam operasional"];
const HOURS_LINE = /(monday|tuesday|wednesday|thursday|friday|saturday|sunday|senin|selasa|rabu|kamis|jumat|sabtu|minggu)[^.\n]{0,40}\d{1,2}[:.]\d{2}/i;

export function classifyOpenStatus(text: string): { state: OpenState; evidence: string } {
  const lower = text.toLowerCase();
  const closed = CLOSED_MARKERS.find((m) => lower.includes(m));
  if (closed) return { state: "closed", evidence: closed };
  const label = HOURS_LABEL.find((m) => lower.includes(m));
  if (label) return { state: "open", evidence: label };
  const line = text.match(HOURS_LINE);
  if (line) return { state: "open", evidence: line[0].trim().slice(0, 60) };
  return { state: "unclear", evidence: "" };
}

// One line per state on a place page. The date always travels with the claim.
export function openStatusLine(status: OpenStatus, lang: Lang): string {
  const date = status.checkedAt;
  if (status.state === "closed")
    return lang === "id"
      ? `Sumber melaporkan cabang ini tutup saat dibaca ${date}.`
      : `The source reports this branch closed when read on ${date}.`;
  if (status.state === "open")
    return lang === "id"
      ? `Sumber mencantumkan jam buka saat dibaca ${date}. Bukan konfirmasi buka hari ini.`
      : `The source lists opening hours, read on ${date}. Not confirmation it is open today.`;
  return lang === "id"
    ? `Status buka belum bisa dipastikan saat dibaca ${date}.`
    : `Whether it is open could not be confirmed when read on ${date}.`;
}
