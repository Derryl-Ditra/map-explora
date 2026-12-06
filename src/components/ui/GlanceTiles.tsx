import type { Venue } from "@/types/venue";
import { decidedAgeRange, formatUnder5Range } from "@/utils/decideAge";
import { localizeAge } from "@/utils/ageLocalize";
import { placeText } from "@/utils/placeLanguage";
import { ShieldCheck } from "lucide-react";

type Lang = "en" | "id";

function formatIdr(n: number): string {
  return `Rp\u00A0${n.toLocaleString("id-ID")}`;
}

function hostOf(url: string): string {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; }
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
  const prices = venue.priceListings ?? [];
  const cheapest = prices.length ? prices.reduce((a, b) => (b.amountIdr < a.amountIdr ? b : a)) : null;
  return (
    <section className="glance-block" aria-label={t("At a glance", "Sekilas")}>
      <p className="glance-eyebrow">{t("At a glance", "Sekilas")}</p>
      <div className="glance">
        <div className={`glance-tile${ageKnown ? "" : " glance-empty"}`}>
          <span className="glance-k">{t("Ages", "Usia")}</span>
          <span className="glance-v">{ageKnown ? localizeAge(formatUnder5Range(decided.minMonths, decided.maxMonths), lang) : t("Not recorded yet", "Belum tercatat")}</span>
          {ageKnown && (
            <span className={`glance-n${ageVerified ? " glance-ok" : ""}`}>
              {ageVerified ? (<><ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />{t("confirmed here", "terkonfirmasi di sini")}</>) : t("not confirmed for this branch", "belum dikonfirmasi untuk cabang ini")}
            </span>
          )}
        </div>
        <div className={`glance-tile${cheapest ? "" : " glance-empty"}`}>
          <span className="glance-k">{t("Price from", "Harga mulai")}</span>
          <span className="glance-v">{cheapest ? formatIdr(cheapest.amountIdr) : t("Not recorded yet", "Belum tercatat")}</span>
          {cheapest && (
            <span className="glance-n">
              {placeText(cheapest.unit, lang, cheapest.unit)}{cheapest.listPriceIdr ? ` · ${t("promo", "promo")}` : ""}
            </span>
          )}
        </div>
        <div className={`glance-tile glance-wide${venue.trialBooking ? "" : " glance-empty"}`}>
          <span className="glance-k">{t("Trial and booking", "Coba gratis dan daftar")}</span>
          <span className="glance-v">{venue.trialBooking ? (lang === "id" && venue.trialBooking.textId ? venue.trialBooking.textId : venue.trialBooking.text) : t("Not recorded yet", "Belum tercatat")}</span>
          {venue.trialBooking && (
            <span className="glance-n">
              <a href={venue.trialBooking.sourceUrl}>{hostOf(venue.trialBooking.sourceUrl)}</a>
              {` · ${t("read", "dibaca")} ${fmtDate(venue.trialBooking.checkedAt, lang)}`}
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
