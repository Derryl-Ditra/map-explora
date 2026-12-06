"use client";
import { publicLocation } from "@/utils/publicLocation";
import { isDeadSourceUrl } from "@/data/deadLinks";
import { phoneHref } from "@/utils/venueSummary";
import { hoursLabel, hoursCaption, hoursTextId } from "@/utils/openingHours";
import { praiseTagText, praiseTagCaption } from "@/utils/praiseTags";
import { topics as concernTopicsId } from "@/components/ReviewSnapshot";
import { localizeAge } from "@/utils/ageLocalize";
import { estimatedPrograms } from "@/data/age-estimates";

import { useState } from "react";
import { Venue, AgeClaim } from "@/types/venue";
import GlanceTiles from "./GlanceTiles";
import { isVerifiedAgeClaim, verifiedPrograms } from "@/utils/ageMatch";
import { canRouteVenue } from "@/utils/mapsLink";
import { decidedAgeRange, formatDecidedRange, formatDecidedMonths, formatUnder5Range, CONFIRM_BY_PHONE, isTrueBrandProgram, AGES_BEING_RECHECKED } from "@/utils/decideAge";
import { formatIsoMonth, trendVerdict } from "@/utils/reviewPulse";
import {
  Phone,
  ShieldCheck,
  Flag,
  Star,
  MapPin,
  ChevronDown,
  Banknote,
} from "lucide-react";

interface VenueDetailsProps {
  venue: Venue;
  onCenterMap?: () => void;
  mapPeek?: boolean;
  onExpandDetails?: () => void;
  lang?: "en" | "id";
}

const REPORTS_KEY = "map-explora-venue-reports";

function formatIdr(n: number): string {
  return `Rp\u00A0${n.toLocaleString("id-ID")}`;
}

function formatCheckedDate(iso: string, lang: "en" | "id" = "en"): string {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

function formatAgeRange(age: AgeClaim): string {
  if (age.minMonths === null && age.maxMonths === null) return "ages not stated";
  const lo = age.minMonths ?? 0;
  if (age.maxMonths === null) return `from ${formatDecidedMonths(lo)}`;
  return formatUnder5Range(lo, age.maxMonths);
}

const MONTH_ID = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
function monthText(iso: string, lang: "en" | "id"): string {
  if (lang !== "id" || !/^\d{4}-\d{2}$/.test(iso)) return formatIsoMonth(iso);
  const [y, m] = iso.split("-");
  return `${MONTH_ID[Number(m) - 1]} ${y}`;
}

function hostOf(url: string): string {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; }
}

const IG_PATH = "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077";
const TT_PATH = "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z";

type LinkKey = "website" | "instagram" | "tiktok";

function BrandIcon({ kind }: { kind: LinkKey }) {
  if (kind === "website") return <svg viewBox="0 0 24 24" aria-hidden="true" className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/></svg>;
  return <svg viewBox="0 0 24 24" aria-hidden="true" className="w-[18px] h-[18px]" fill="currentColor"><path d={kind === "instagram" ? IG_PATH : TT_PATH}/></svg>;
}

const LINK_LABEL: Record<LinkKey, string> = {
  website: "Website",
  instagram: "Instagram",
  tiktok: "TikTok",
};

function OfficialLinks({ venue }: { venue: Venue }) {
  const links = (["website", "instagram", "tiktok"] as const)
    .map((key) => ({ key, href: venue[key] }))
    .filter((l) => Boolean(l.href) && !isDeadSourceUrl(l.href)); // 2026-11-22 QC fix: dead site icons hidden
  if (links.length === 0) return null;
  // Small quiet glyphs share the existing Compare row; each link keeps a 44px target.
  return (
    <nav aria-label="Official pages" className="shrink-0 flex items-center gap-0" data-testid="official-links">
      {links.map(({ key, href }) => (
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${LINK_LABEL[key]} (opens in a new tab)`}
          title={LINK_LABEL[key]}
          className="w-12 h-12 inline-flex items-center justify-center rounded-md shrink-0 text-[#6d675f] hover:text-[#14532d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a7a4a]"
        >
          <BrandIcon kind={key} />
        </a>
      ))}
    </nav>
  );
}

export default function VenueDetails({
  venue, onCenterMap, mapPeek, onExpandDetails, lang = "en",
}: VenueDetailsProps) {
  const [reportOpen, setReportOpen] = useState(false);
  const [reportText, setReportText] = useState("");
  const [reportSaved, setReportSaved] = useState(false);
  const [whyOpen, setWhyOpen] = useState(false);
  // The whole card follows the map language (EN | ID switch on the home).
  const t = (en: string, id: string) => (lang === "id" ? id : en);
  const hoursLang = lang;
  const fmtDate = (iso: string) => formatCheckedDate(iso, lang);
  const confirmPhone = t(CONFIRM_BY_PHONE, "Konfirmasi dulu lewat telepon.");
  const ageText = (x: string) => localizeAge(x, lang);

  const saveReport = () => {
    if (!reportText.trim()) return;
    try {
      const existing = JSON.parse(localStorage.getItem(REPORTS_KEY) ?? "[]");
      existing.push({ venueId: venue.id, note: reportText.trim(), at: new Date().toISOString() });
      localStorage.setItem(REPORTS_KEY, JSON.stringify(existing));
      setReportSaved(true);
      setReportText("");
    } catch {
      setReportSaved(false);
    }
  };

  const offered = verifiedPrograms(venue).sort((a,b) => a.age.minMonths! - b.age.minMonths! || (a.age.maxMonths ?? Infinity) - (b.age.maxMonths ?? Infinity));
  // Brand-level offered programs (owner ask 2026-11-22: capture and show
  // general data): official brand pages state these ages, but the branch has
  // not confirmed its own. Shown separately, never as verified, and never
  // part of exact age matching (verifiedPrograms above stays branch-only).
  // QC on PR #106: only true brand-level provider-confirmed claims belong
  // here; branch classes with boundary-ambiguous notes (Rockstar, Outgrow)
  // and partner-listed classes (Happy Kamper, Teman Autis) render under a
  // neutral label with their source named per item, below.
  const brandPrograms = venue.programs.filter((p) => !offered.includes(p) && isTrueBrandProgram(p));
  const otherPrograms = venue.programs.filter(
    (p) => p.offering === "offered" && (p.age.minMonths ?? 0) < 60 && !offered.includes(p) && !isTrueBrandProgram(p) && p.age.minMonths != null && p.age.maxMonths != null
  );
  // One list: verified classes first, then brand and provider-listed ones.
  const classRows = [
    ...offered.map((p) => ({ p, verified: true })),
    ...[...brandPrograms, ...otherPrograms].map((p) => ({ p, verified: false })),
  ].filter((row, i, all) => all.findIndex((r) => r.p.name === row.p.name) === i);
  const noneVerified = classRows.length > 0 && !classRows.some((r) => r.verified);
  const mixedVerification = classRows.some((r) => r.verified) && classRows.some((r) => !r.verified);
  const sourceUrls = classRows.map((r) => r.p.age.providerAgeUrl).filter((u): u is string => !!u && !isDeadSourceUrl(u));
  const classSources = [...new Map(sourceUrls.map((u) => [hostOf(u), { host: hostOf(u), url: u }])).values()];
  const classCheckedAt = classRows.map((r) => r.p.age.sourceCheckedAt).filter((d): d is string => !!d).sort().at(-1);
  // Owner rule 2026-11-22 (follow-up): always a decided range, never a shrug.
  const decided = decidedAgeRange(venue);
  // Stored ages and fees failed a verification pass: hide the numbers, show one line.
  const pending = !!venue.pendingReverification;
  const [allClasses, setAllClasses] = useState(false);
  const estimates = estimatedPrograms(venue);
  const branchAge = venue.branchAge && isVerifiedAgeClaim(venue.branchAge) ? venue.branchAge : null;
  const term = venue.programs.find((p) => p.term)?.term;

  return (
    <div className={`${mapPeek ? "draft-card-peek" : ""} flex flex-col gap-3.5 text-[#221d18] text-[1rem]`}>
      <div className="flex flex-col gap-1">
        {venue.chain && venue.chain !== venue.branchName && <p className="text-sm font-medium text-[#6d675f]">{venue.chain}</p>}
        <h2 className="text-[1.5rem] font-bold leading-tight break-words">{venue.branchName}</h2>
        <div className="flex flex-wrap items-center justify-between gap-x-3 text-sm text-[#6d675f]">
          <span>{venue.area}</span>
          {onCenterMap && <button type="button" onClick={onCenterMap} aria-label={t("Show on map", "Lihat di peta")} className="flex min-h-12 items-center gap-1.5 text-[#14532d] font-semibold rounded-md focus-visible:outline-2"><MapPin className="w-4 h-4" aria-hidden="true"/>{t("Show on map", "Lihat di peta")}</button>}
        </div>
        {mapPeek && <button type="button" onClick={onExpandDetails} className="md:hidden min-h-12 text-sm font-semibold text-[#14532d] text-left">{t("See classes and reviews", "Lihat kelas dan ulasan")}</button>}
      </div>

      {/* Answer first (design language v5, decided 5 Dec 2026): confirmed age,
          price and trial lead the card. Hidden while ages/fees are re-checked. */}
      {!pending && <GlanceTiles venue={venue} lang={lang === "id" ? "id" : "en"} />}

      {/* Classes: one list, one source line. The first thing a parent scans. */}
      <section className="pb-4 border-b border-[#e7e0d4] flex flex-col gap-2" aria-label={t("Classes by age", "Kelas menurut usia")}>
        <h3 className="font-bold text-[1rem] text-[#221d18]">{t("Classes by age", "Kelas menurut usia")}</h3>
        {pending ? (
          <span className="text-[1rem] text-[#6d675f]">{t(AGES_BEING_RECHECKED, "Usia dan biaya sedang dicek ulang.")}</span>
        ) : classRows.length === 0 && !branchAge ? (
          <span className="text-[1rem] text-[#6d675f]">
            {decided.confidence === "general"
              ? `${t("Ages not published", "Usia tidak dipublikasikan")}. ${confirmPhone}`
              : `${decided.confidence === "brand" ? t("Brand", "Usia dari merek") : t("Listed", "Usia tercantum")}${lang === "id" ? ": " : " ages: "}${ageText(formatDecidedRange(decided.minMonths, decided.maxMonths))}. ${confirmPhone}`}
          </span>
        ) : (
          <>
            {branchAge && <p className="text-[1rem] font-medium text-[#221d18]">{t("Branch statement", "Kata cabang")}: {ageText(formatAgeRange(branchAge))}</p>}
            <ul className="flex flex-col divide-y divide-[#efe9de]">
              {(allClasses ? classRows : classRows.slice(0, 4)).map(({ p, verified }) => (
                <li key={p.name} className="flex items-baseline justify-between gap-4 py-1.5 text-[1rem] leading-6">
                  <span className="min-w-0">{p.name}</span>
                  <span className="shrink-0 text-[#4a443c] tabular-nums flex items-center gap-1">
                    {verified && <ShieldCheck aria-label={t("Confirmed for this branch", "Terkonfirmasi untuk cabang ini")} className="w-3.5 h-3.5 text-[#14532d]" />}
                    {ageText(formatAgeRange(p.age))}
                  </span>
                </li>
              ))}
            </ul>
            {classRows.length > 4 && <button type="button" onClick={() => setAllClasses((v) => !v)} aria-expanded={allClasses} className="min-h-12 self-start text-sm font-semibold text-[#14532d] rounded-md focus-visible:outline-2">{allClasses ? t("Show fewer", "Tampilkan lebih sedikit") : t(`Show all ${classRows.length} classes`, `Lihat semua ${classRows.length} kelas`)}</button>}
            {(classSources.length > 0 || mixedVerification) && (
              <p className="text-[0.875rem] text-[#6d675f]">
                {noneVerified && <>{t("Not confirmed for this branch. ", "Belum terkonfirmasi untuk cabang ini. ")}</>}
                {mixedVerification && <>{t("Check mark: confirmed for this branch. Other ages are provider-listed; ", "Tanda centang: terkonfirmasi untuk cabang ini. Usia lainnya dari pihak penyedia; ")}{confirmPhone.toLowerCase()} </>}
                {classSources.length > 0 && <>{t("Ages from", "Usia dari")} {classSources.map((s, i) => <span key={s.url}>{i > 0 && ", "}<a href={s.url} target="_blank" rel="noopener noreferrer" className="underline text-[#1a7a4a] inline-flex items-center min-h-12 -my-3">{s.host}</a></span>)}{classCheckedAt && `${t(", read ", ", dibaca ")}${fmtDate(classCheckedAt)}`}.</>}
              </p>
            )}
          </>
        )}
      </section>

      {estimates.length > 0 && !pending && (
        <div className="py-3 border-b border-[#e7e0d4] flex flex-col gap-3">
          <span className="font-bold">{t("Estimated ages", "Perkiraan usia")}</span>
          {estimates.map(estimate => {
            return <div key={estimate.name} className="flex flex-col gap-1 text-[0.9375rem]">
              <span className="font-semibold">{estimate.name}: {estimate.minMonths} {t("to", "sampai")} {estimate.maxMonths} {t("months", "bulan")}</span>
              <div className="flex flex-wrap gap-3">{estimate.sources.map((url, i) => <a key={url} href={url} target="_blank" rel="noopener noreferrer" className="text-[#1a7a4a] underline inline-flex items-center min-h-12 -my-3">{t("Source", "Sumber")} {i + 1}</a>)}</div>
            </div>;
          })}
        </div>
      )}

      {(["age-conflict", "parent-review", "class-details"] as const).map(kind => {
        // Explicit note kinds render whenever set; legacy conflict notes still
        // key off sourceConflict when no kind is recorded.
        const notes = venue.programs.filter(program => (program.noteKind ?? (program.age.sourceConflict ? "age-conflict" : undefined)) === kind);
        if (!notes.length) return null;
        const ageConflict = kind === "age-conflict";
        return <section key={kind} className={ageConflict ? "rounded-xl bg-[#fff8e8] border border-[#ead9ae] p-3.5 flex flex-col gap-2" : "py-2 flex flex-col gap-2"} data-testid={ageConflict ? "age-conflicts" : "program-notes"}>
          <span className="font-bold text-[#221d18]">{ageConflict ? t("Age details to confirm", "Usia yang perlu dicek") : kind === "parent-review" ? t("Parent review note", "Catatan ulasan orang tua") : t("Class details to check", "Detail kelas yang perlu dicek")}</span>
          {notes.map(program => <div key={program.name} className={`text-[0.875rem] ${ageConflict ? "text-[#665026]" : "text-[#6d675f]"}`}>
            <p><strong>{program.name}:</strong> {program.note}</p>
            {program.age.providerAgeUrl && !isDeadSourceUrl(program.age.providerAgeUrl) && <a href={program.age.providerAgeUrl} target="_blank" rel="noopener noreferrer" className="underline text-[#1a7a4a] mr-3 inline-flex items-center min-h-12 -my-3">{t("Program source", "Sumber program")}</a>}
            {program.noteUrl && !isDeadSourceUrl(program.noteUrl) && <a href={program.noteUrl} target="_blank" rel="noopener noreferrer" className="underline text-[#1a7a4a] inline-flex items-center min-h-12 -my-3">{program.noteLabel || t("Other source", "Sumber lain")}</a>}
          </div>)}
        </section>;
      })}

      {/* Branch reviews (only when collected for this branch) */}
      {venue.reviews && (
        <div className="pb-4 border-b border-[#e7e0d4] flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-[1rem] text-[#221d18] flex items-center gap-2">
              <Star className="w-4.5 h-4.5 text-[#f59e0b] fill-[#f59e0b]" />
              {t("Branch reviews", "Ulasan cabang")}
            </span>
            {/* Locked format (5 Dec 2026): star, number, count; unknown reads "Not recorded yet". */}
            {venue.reviews.rating !== null ? (
              <span className="text-[1rem] font-bold text-[#221d18]">
                ★ {venue.reviews.rating.toFixed(1)}
                {venue.reviews.reviewCount !== null && (
                  <span className="text-[#6d675f] font-medium">{` (${venue.reviews.reviewCount})`}</span>
                )}
                {venue.reviews.reviewCount !== null && venue.reviews.reviewCount < 10 && (
                  <span className="text-[#6d675f] font-medium">{t(" · few ratings", " · sedikit penilaian")}</span>
                )}
              </span>
            ) : (
              <span className="text-[0.875rem] font-medium text-[#6d675f]">{t("Not recorded yet", "Belum tercatat")}</span>
            )}
          </div>
          {(() => {
            // Review trend restored 2026-11-22 at Derryl's request: one compact
            // data row, shown only when the trend is evidence-backed (no fallback prose).
            const verdict = trendVerdict(venue.reviews);
            const trendCompare = (r: NonNullable<Venue["reviews"]>, en: string) => { const ev = r.trendEvidence; return lang === "id" && ev && ev.method === "maps-window-3m-3m" ? `3 bulan terakhir: rata-rata ${ev.newerAvg!.toFixed(1)} (${ev.newerHalf} ulasan) vs 3 bulan sebelumnya: rata-rata ${ev.olderAvg!.toFixed(1)} (${ev.olderHalf} ulasan)` : en; };
            if (!verdict.trend) return null;
            const badge = {
              improving: "bg-[#dcfce7] text-[#166534]",
              steady: "bg-[#f1ede6] text-[#4a443c]",
              worsening: "bg-[#fee2e2] text-[#b91c1c]",
              mixed: "bg-[#fef3c7] text-[#92400e]",
            }[verdict.trend];
            const label = ({ improving: t("Improving", "Membaik"), steady: t("Steady", "Stabil"), worsening: t("Worsening", "Memburuk"), mixed: t("Mixed", "Campuran") })[verdict.trend];
            return (
              <div className="flex flex-wrap items-center gap-2 text-[0.9375rem]">
                <span className="font-semibold text-[#221d18]">{t("Trend", "Tren")}:</span>
                <span className={`text-sm font-semibold px-1.5 py-0.5 rounded-md ${badge}`}>{label}</span>
                {verdict.comparisonText && (
                  <span className="text-[#4a443c]">{trendCompare(venue.reviews, verdict.comparisonText)}</span>
                )}
              </div>
            );
          })()}
          {(venue.reviews.praiseThemes.length > 0 ||
          venue.reviews.complaintThemes.length > 0) && (
            <>
              {venue.reviews.praiseThemes.length > 0 && (
                <div className="text-[0.9375rem] text-[#4a443c]">
                  <span className="font-semibold text-[#221d18]">{t("Praised", "Dipuji")}: </span>
                  {venue.reviews.praiseThemes.map((x) => praiseTagText(x, lang)).filter(Boolean).join("; ")}
                </div>
              )}
              {venue.reviews.praiseTagsReadAt && venue.reviews.praiseThemes.length > 0 && (
                <div className="text-[0.9375rem] text-[#6d675f]">{praiseTagCaption(fmtDate(venue.reviews.praiseTagsReadAt), lang)}</div>
              )}
              {venue.reviews.complaintThemes.length > 0 && (
                <div className="text-[0.9375rem] text-[#4a443c]">
                  <span className="font-semibold text-[#221d18]">
                    {venue.reviews.lowRatedCount != null
                      ? t(`Concerns (from ${venue.reviews.lowRatedCount} ${venue.reviews.lowRatedCount === 1 ? "review" : "reviews"} rated 3 stars or lower): `, `Keluhan (dari ${venue.reviews.lowRatedCount} ulasan bintang 3 ke bawah): `)
                      : t("Concerns: ", "Keluhan: ")}
                  </span>
                  {venue.reviews.complaintThemes.map((x) => (lang === "id" ? concernTopicsId[x] || "lihat sumber" : x)).join("; ")}
                </div>
              )}
            </>
          )}
          {venue.reviews.ratingReadAt && venue.reviews.checkedAt !== venue.reviews.ratingReadAt && (
            <span className="text-[0.9375rem] text-[#6d675f]">
              {t("Rating and count read ", "Nilai dan jumlah dibaca ")}{fmtDate(venue.reviews.ratingReadAt)}.{(venue.reviews.complaintThemes.length > 0 || (venue.reviews.praiseThemes.length > 0 && !venue.reviews.praiseTagsReadAt)) && (lang === "id" ? ` ${venue.reviews.praiseThemes.length > 0 && !venue.reviews.praiseTagsReadAt ? "Topik" : "Keluhan"} di atas dari sampel ${fmtDate(venue.reviews.checkedAt)} dan bisa berbeda dengan nilai sekarang.` : ` ${venue.reviews.praiseThemes.length > 0 && !venue.reviews.praiseTagsReadAt ? "Themes" : "Concerns"} above are from the ${fmtDate(venue.reviews.checkedAt)} sample and may not match the current rating.`)}
            </span>
          )}
          {venue.reviews.latestReview?.date && (
            <span className="text-[0.9375rem] text-[#6d675f]">
              {t("Latest review", "Ulasan terbaru")}: {venue.reviews.latestReview.approximate ? monthText(venue.reviews.latestReview.date, lang) : fmtDate(venue.reviews.latestReview.date)}{venue.reviews.checkedAt && `${t(", checked ", ", dicek ")}${fmtDate(venue.reviews.checkedAt)}`}.
            </span>
          )}
          {venue.reviews.sourceUrl && (
            <a href={venue.reviews.sourceUrl} target="_blank" rel="noopener noreferrer" className="self-start underline text-[#1a7a4a] font-medium min-h-12 inline-flex items-center">
              {venue.reviews.source}
            </a>
          )}
        </div>
      )}

      <div className="flex flex-nowrap items-center justify-between gap-1 py-1">
        <OfficialLinks venue={venue}/>
        <button type="button" onClick={()=>window.dispatchEvent(new CustomEvent("map-explora-compare",{detail:venue.id}))} className="min-h-12 px-3 text-base font-semibold text-[#14532d] rounded-md focus-visible:outline-2">{t("Compare this place", "Bandingkan tempat ini")}</button>
      </div>
      <details className="border-b border-[#e7e0d4] pb-3"><summary className="min-h-12 cursor-pointer text-sm text-[#6d675f] flex items-center justify-between">{t("Address and travel details", "Alamat dan info perjalanan")}<ChevronDown className="w-4 h-4"/></summary><p className="text-sm leading-6">{publicLocation(venue).address}</p></details>

      {/* One travel-note panel retains every location disclaimer without repeated alerts. */}
      {(publicLocation(venue).notice || venue.caution) && <section className="py-2 flex flex-col gap-2 text-[0.9375rem] text-[#6d675f]">
        <h3 className="font-semibold text-[#4a443c]">{t("Before you travel", "Sebelum berangkat")}</h3>
        {publicLocation(venue).notice && <p>{publicLocation(venue).notice}</p>}
        {venue.caution && <p>{venue.caution}</p>}
      </section>}


      {/* Standing rule 2026-11-20: the approximate-location warning stays,
          one short line below the content, never on top. */}
      {!canRouteVenue(venue) && (
        <p className="text-[0.9375rem] text-[#6d675f]">{t("Approximate location. Confirm the venue before travelling.", "Lokasi perkiraan. Pastikan tempatnya sebelum berangkat.")}</p>
      )}

      {venue.cardNote && (
        <p className="text-[0.9375rem] text-[#6d675f]" data-testid="card-note">{venue.cardNote}</p>
      )}

      {/* Prices: provenance belongs to each listing; legacy entries default to partner. */}
      {!pending && venue.priceListings && venue.priceListings.length > 0 && (
        <div className="py-3 border-b border-[#e7e0d4] flex flex-col gap-2.5" data-testid="price-listings">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Banknote aria-hidden="true" className="w-5 h-5 text-[#6d675f]" />
              <span className="font-bold text-[1rem] text-[#221d18]">{t("Price", "Harga")}</span>
            </div>
          </div>
          {venue.priceListings.map((pl) => (
            <div key={`${pl.label}-${pl.sourceUrl}`} className="flex flex-col gap-0.5">
              <span className="text-[1rem] text-[#221d18]">
                {/* Locked format (5 Dec 2026): promo prices carry the list price crossed out and a "promo" tag. */}
                {pl.listPriceIdr ? <s className="text-[#6d675f] font-normal text-[0.875rem] mr-1.5">{formatIdr(pl.listPriceIdr)}</s> : null}
                <span className="font-bold">{formatIdr(pl.amountIdr)}{pl.amountIdrMax ? `\u2013${formatIdr(pl.amountIdrMax).replace(/^Rp\s*/, "")}` : ""}</span>
                {pl.listPriceIdr ? <span className="promo-tag">{t("promo", "promo")}</span> : null}
                {` ${pl.unit}`}
              </span>
              <span className="text-[0.9375rem] text-[#4a443c]">{pl.label}{pl.sourceKind === "official" ? "" : t(" (partner listing)", " (daftar mitra)")}</span>
              {pl.note && pl.note.split("; ").slice(0, 2).map((row, ri) => (
                <span key={ri} className="text-[0.875rem] text-[#6d675f]">{row}</span>
              ))}
              {pl.schedule && <span className="text-[0.9375rem] text-[#4a443c]">{pl.schedule}</span>}
              <span className="text-[0.875rem] text-[#6d675f]">
                {t("From", "Dari")}{" "}
                <a href={pl.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline text-[#1a7a4a] font-semibold">
                  {pl.source}
                </a>
                {t(", read ", ", dibaca ")}{fmtDate(pl.checkedAt)}
              </span>
            </div>
          ))}
        </div>
      )}

      {venue.distance ? <p className="text-sm text-[#6d675f]">{t("Straight-line distance", "Jarak garis lurus")}: {venue.distance} km</p> : null}

      {/* Phone */}
      {venue.phone && venue.phoneScope === "shared-enquiry" && <p className="text-[0.875rem] text-[#6d675f]">{t("Chain enquiry line, not this branch", "Nomor pusat, bukan cabang ini")}</p>}
      {venue.phone && (
        <div className="flex items-center gap-1.5 text-[1rem] text-[#4a443c]">
          <Phone aria-hidden="true" className="w-4 h-4 text-[#6d675f] shrink-0" />
          {phoneHref(venue.phone) ? (
            <a href={phoneHref(venue.phone)!} className="inline-flex items-center min-h-12 underline text-[#1a7a4a] font-semibold" aria-label={`${t("Call", "Telepon")} ${venue.chain || venue.branchName}: ${venue.phone}`}>
              {venue.phone}
            </a>
          ) : <span>{venue.phone}</span>}
        </div>
      )}

      {venue.openingHours && (
        <p className="text-[1rem] text-[#4a443c]">
          {hoursLabel(venue.openingHours.kind, hoursLang, venue.openingHours.source)}: {hoursLang === "id" ? hoursTextId(venue.openingHours.text) : venue.openingHours.text}
          <span className="block text-[0.875rem] text-[#6d675f]">
            {hoursLang === "id" ? "Dari" : "From"}{" "}
            <a href={venue.openingHours.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center min-h-12 underline text-[#1a7a4a] font-semibold">{venue.openingHours.source === "google-maps" ? "Google Maps" : hoursLang === "id" ? "situs resmi" : "official site"}</a>
            {hoursLang === "id" ? ", dibaca " : ", read "}{fmtDate(venue.openingHours.checkedAt)}. {hoursCaption(venue.openingHours.source, hoursLang)}
          </span>
        </p>
      )}

      {/* Why we list this: verification detail, one level down */}
      <div className="border-t border-[#e7e0d4] pt-1">
        <button
          type="button"
          onClick={() => setWhyOpen((v) => !v)}
          className="flex items-center gap-1.5 text-[0.9375rem] font-semibold text-[#6d675f] hover:text-[#221d18] min-h-12 py-2 transition-colors"
        >
          <ChevronDown className={`w-4 h-4 transition-transform ${whyOpen ? "rotate-180" : ""}`} />
          <span>{t("Why we list this place", "Kenapa tempat ini ada di daftar")}</span>
        </button>
        {whyOpen && (
          <div className="flex flex-col gap-1.5 pb-2 text-[1rem] text-[#4a443c]">
            {term && <span>{t("Term", "Periode")}: {term}</span>}
            {!isDeadSourceUrl(venue.sourceUrl) && (
              <span className="text-[#6d675f]">
                {t("Source", "Sumber")}: {venue.sourceUrl} -{" "}
                {venue.lastCheckedAt ? `${t("checked", "dicek")} ${venue.lastCheckedAt}` : t("not yet verified", "belum diverifikasi")}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Report a problem (stored on this device only) */}
      <div className="border-t border-[#e7e0d4]">
        <button
          type="button"
          onClick={() => { setReportOpen((v) => !v); setReportSaved(false); }}
          className="flex items-center gap-1.5 text-[0.9375rem] font-semibold text-[#6d675f] hover:text-[#221d18] min-h-12 py-2 transition-colors"
        >
          <Flag className="w-4 h-4" />
          <span>{t("Report a problem with this place", "Laporkan masalah di tempat ini")}</span>
        </button>
        {reportOpen && (
          <div className="flex flex-col gap-2 pb-2">
            {reportSaved ? (
              <p className="text-[0.9375rem] text-[#6d675f]">
                {t("Saved on this device for your next data pass. Nothing was sent.", "Tersimpan di perangkat ini. Tidak ada yang dikirim.")}
              </p>
            ) : (
              <>
                <textarea
                  value={reportText}
                  onChange={(e) => setReportText(e.target.value)}
                  placeholder={t("e.g. branch closed, wrong address, class not offered", "mis. cabang tutup, alamat salah, kelas tidak ada")}
                  rows={2}
                  className="w-full bg-white border border-[#e7e0d4] rounded-2xl p-3 text-[1rem] text-[#221d18] placeholder-[#6d675f] focus:outline-none focus:border-[#1a7a4a]"
                />
                <button
                  type="button"
                  onClick={saveReport}
                  className="self-start px-4 py-2.5 rounded-full bg-white hover:bg-[#fbf9f5] border border-[#e7e0d4] text-[0.9375rem] font-semibold text-[#221d18] transition-colors"
                >
                  {t("Save note on this device", "Simpan catatan di perangkat ini")}
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
                  }
// Trailing sentinel: absorbs the web editor last-line indent artifact.
