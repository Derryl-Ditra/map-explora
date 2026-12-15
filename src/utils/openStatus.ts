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

// Markup carries text no reader ever sees: inline scripts, styles, JSON blobs, translation tables,
// comments and template markup. A storefront's own "temporarily_closed" translation key is not a
// statement about this branch, so the label is matched against the text a reader would see.
//
// noscript text is kept. This checker reads a plain fetch, which is exactly the non-JavaScript
// reader, so what a browser shows in place of a script is visible text here.
const INVISIBLE_BLOCKS = [
  /<script\b[\s\S]*?<\/script\s*>/gi,
  /<style\b[\s\S]*?<\/style\s*>/gi,
  /<template\b[\s\S]*?<\/template\s*>/gi,
  /<!--[\s\S]*?-->/g,
];
const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  rsquo: "\u2019",
  lsquo: "\u2018",
  ldquo: "\u201c",
  rdquo: "\u201d",
  mdash: "\u2014",
  ndash: "\u2013",
  hellip: "\u2026",
};

// A tag starts with a letter, a closing slash or a bang, and its body cannot contain another "<".
// A bare "<" in running text ("usia < 5 tahun") or a stray "<lima" with no closing bracket is not a
// tag, and must not swallow the text that follows it.
const TAG = /<[/!a-zA-Z][^<>]*>/g;

// An unclosed script, style or template tag still hides everything after it, but only once its own
// opening ">" has arrived. Without one there is no tag, and the rest of the page stays readable.
const UNCLOSED_BLOCK = /<(script|style|template)\b[^<>]*>[\s\S]*$/i;

// The text a reader sees. Takes a raw response body (HTML) or plain text, and returns the visible
// text with scripts, styles, template markup, comments, tags and entities resolved.
export function visibleText(html: string): string {
  let text = html ?? "";
  for (const re of INVISIBLE_BLOCKS) text = text.replace(re, " ");
  text = text.replace(UNCLOSED_BLOCK, " ");
  text = text.replace(TAG, " ");
  text = text.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (whole, name: string) => {
    const key = name.toLowerCase();
    const code = key.startsWith("#x") ? parseInt(key.slice(2), 16) : key.startsWith("#") ? parseInt(key.slice(1), 10) : NaN;
    if (!Number.isNaN(code)) return String.fromCodePoint(code > 0 && code <= 0x10ffff ? code : 32);
    return ENTITIES[key] ?? " ";
  });
  return text.replace(/\s+/g, " ").trim();
}

// Takes the raw response body (HTML) or plain text; both are reduced to the text a reader sees
// before any closure label is looked for.
export function classifyOpenStatus(html: string): { state: OpenState; evidence: string } {
  const trimmed = visibleText(html);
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
