import React from "react";
import type { Venue } from "@/types/venue";
import { decidedAgeRange, formatUnder5Range } from "@/utils/decideAge";
import { localizeAge } from "@/utils/ageLocalize";
import { placeText } from "@/utils/placeLanguage";
import { trialFacts } from "@/utils/trialFacts";
import { isDeadSourceUrl } from "@/data/deadLinks";
import { ShieldCheck } from "lucide-react";

type Lang = "en" | "id";

function formatIdr(n: number): string {
  return `Rp\u00A0${n.toLocaleString("id-ID")}`;
}

function hostOf(url: string): string {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; }
}

// Hosts wrap after each dot (<wbr>), never mid-segment unless the segment
// itself is too long for the tile (overflow-wrap:anywhere is the fallback).
function hostEl(host: string) {
  const segs = host.split(".");
  return <span>{segs.map((seg, i) => <React.Fragment key={i}>{i > 0 ? <wbr /> : null}{i > 0 ? "." : ""}{seg}</React.Fragment>)}</span>;
}

function fmtDate(iso: string, lang: Lang): string {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

// "At a glance" tiles (design language v5, decided 5 Dec 2026): confirmed age,
// price and trial lead each place. Each fact keeps its source and date; an
// unknown fact reads "Not recorded yet" / "Belum tercatat" (approved wording).
export default function GlanceTiles({ venue, lang }: { venue: Venue; lang: Lang }) {
  const t = (en: string, id: string) => (lang === "id" ? id : en);
  const decided = decidedAgeRange(venue);
  const ageKnown = decided.confidence !== "general";
  const ageVerified = decided.confidence === "verified";
  // "Price from" is the cheapest tuition or session price; one-off signup
  // charges (registration, enrollment, joining, admin), play tickets, pool
  // admission, entry fees, playground passes and trial packages never set the
  // floor (review 2026-12-06, r3-r5).
  const NON_TUITION = /registr|enrol|join|admin|ticket|admission|public[- ]play|day pass|drop-in|trial|entry|playground/i;
  const prices = (venue.priceListings ?? []).filter((p) => !NON_TUITION.test(`${p.unit} ${p.label}`));
  const cheapest = prices.length ? prices.reduce((a, b) => (b.amountIdr < a.amountIdr ? b : a)) : null;
  const trial = trialFacts(venue, lang)[0] ?? null;
  const ageSrcs = [...(venue.branchAge ? [venue.branchAge] : []), ...venue.programs.filter((p) => p.offering !== "not-offered").map((p) => p.age)]
    .filter((a) => a.providerAgeUrl);
  const ageSource = ageSrcs[0]?.providerAgeUrl ?? null;
  const ageDate = ageSrcs.map((a) => a.sourceCheckedAt).filter((d): d is string => !!d).sort().at(-1) ?? null;
  return (
    <section className="glance-block" aria-label={t("At a glance", "Sekilas")}>
      <p className="glance-eyebrow">{t("At a glance", "Sekilas")}</p>
      <div className="glance">
        <div className={`glance-tile${ageKnown ? "" : " glance-empty"}`}>
          <span className="glance-k">{t("Ages", "Usia")}</span>
          <span className="glance-v">{ageKnown ? localizeAge(formatUnder5Range(decided.minMonths, decided.maxMonths), lang) : t("Not recorded yet", "Belum tercatat")}</span>
          {ageKnown && (
            <span className="glance-n">
              <span className={ageVerified ? "glance-ok" : undefined}>{ageVerified ? (<><ShieldCheck className="w-4 h-4 shrink-0 inline" aria-hidden="true" />{t("confirmed here", "terkonfirmasi di sini")}</>) : t("not confirmed for this branch", "belum dikonfirmasi untuk cabang ini")}</span>
              {ageSource && (isDeadSourceUrl(ageSource) ? <span>{hostEl(hostOf(ageSource))}</span> : <a href={ageSource}>{hostEl(hostOf(ageSource))}</a>)}
              {ageDate && <span>{t("read", "dibaca")} {fmtDate(ageDate, lang)}</span>}
            </span>
          )}
        </div>
        <div className={`glance-tile${cheapest ? "" : " glance-empty"}`}>
          <span className="glance-k">{t("Price from", "Harga mulai")}</span>
          <span className={cheapest ? "glance-v glance-num" : "glance-v"}>{cheapest ? formatIdr(cheapest.amountIdr) : t("Not recorded yet", "Belum tercatat")}</span>
          {cheapest && (
            <span className="glance-n">
              <span>{placeText(cheapest.unit, lang, cheapest.unit)}{cheapest.listPriceIdr ? ` · ${t("promo", "promo")}` : ""}</span>
              {cheapest.sourceUrl && (isDeadSourceUrl(cheapest.sourceUrl) ? <span>{hostEl(hostOf(cheapest.sourceUrl))}</span> : <a href={cheapest.sourceUrl}>{hostEl(hostOf(cheapest.sourceUrl))}</a>)}
              {cheapest.checkedAt && <span>{t("read", "dibaca")} {fmtDate(cheapest.checkedAt, lang)}</span>}
            </span>
          )}
        </div>
        <div className={`glance-tile glance-wide${trial ? "" : " glance-empty"}`}>
          <span className="glance-k">{t("Trial and booking", "Coba gratis dan daftar")}</span>
          <span className="glance-v">{trial ? trial.text : t("Not recorded yet", "Belum tercatat")}</span>
          {trial && (
            <span className="glance-n">
              {trial.sourceUrl && <a href={trial.sourceUrl}>{hostEl(hostOf(trial.sourceUrl))}</a>}
              {trial.date ? <span>{t("read", "dibaca")} {fmtDate(trial.date, lang)}</span> : ""}
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
