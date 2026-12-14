// Trading status for a branch: has the branch been reported closed, and when was that last read?
//
// Owner decision, 2026-12-14: three states, each printed with the date it was read, and no state
// ever claims a branch is open. A listing, an hours block or the absence of a closure notice is not
// proof that a place is trading today, so the field never says so.
//
//   closed            - the source page carries an explicit closure label for the branch.
//   no-closure-label  - the source page was read and carries no closure label. That is all it means.
//   unclear           - the page could not be read, or it answered with nothing usable.
//
// Separate from operatingStatus, which records only where the branch is listed. A venue with no
// openStatus has not been checked yet and must not be shown as anything.
export type OpenState = "closed" | "no-closure-label" | "unclear";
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

// A page that answered with almost nothing tells us nothing either way.
const MIN_USABLE_CHARS = 200;

export function classifyOpenStatus(text: string): { state: OpenState; evidence: string } {
  const trimmed = (text ?? "").trim();
  if (trimmed.length < MIN_USABLE_CHARS) return { state: "unclear", evidence: "page too short to read" };
  const lower = trimmed.toLowerCase();
  const closed = CLOSED_MARKERS.find((m) => lower.includes(m));
  if (closed) return { state: "closed", evidence: closed };
  return { state: "no-closure-label", evidence: "" };
}

// One line per state on a place page. The date always travels with the claim, and no line says a
// branch is open.
export function openStatusLine(status: OpenStatus, lang: Lang): string {
  const date = status.checkedAt;
  if (status.state === "closed")
    return lang === "id"
      ? `Sumber melaporkan cabang ini tutup saat dibaca ${date}.`
      : `The source reports this branch closed when read on ${date}.`;
  if (status.state === "no-closure-label")
    return lang === "id"
      ? `Tidak ada keterangan tutup di sumber saat dibaca ${date}. Bukan bukti tempat ini beroperasi hari ini.`
      : `No closure notice on the source when read on ${date}. Not proof it is operating today.`;
  return lang === "id"
    ? `Belum bisa dicek apakah cabang ini masih beroperasi. Sumber dibaca ${date}.`
    : `Whether this branch still operates could not be checked. Source read ${date}.`;
}

// Report files are named by the run's Jakarta date and time, never by UTC. A 02:00 WIB run on the
// 15th happens at 19:00 UTC on the 14th, and naming the file by UTC overwrote the previous day's
// report. The time is in the name too, so two runs can never collide even on the same day.
export function reportFileName(nowMs: number): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date(nowMs));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const hour = get("hour") === "24" ? "00" : get("hour");
  return `report-${get("year")}-${get("month")}-${get("day")}T${hour}${get("minute")}.json`;
}
