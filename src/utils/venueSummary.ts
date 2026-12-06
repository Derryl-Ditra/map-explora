import type { Venue } from '../types/venue';
import { localizeAge } from './ageLocalize';
import { isVerifiedAgeClaim, verifiedPrograms, mergeAgeRanges } from './ageMatch';
import { decidedAgeSummary, formatUnder5Range, AGES_BEING_RECHECKED } from './decideAge';

export function cardAgeSummary(venue: Venue, lang: 'en' | 'id' = 'en'): string {
  if (venue.pendingReverification) return lang === 'id' ? 'Usia dan biaya sedang dicek ulang.' : AGES_BEING_RECHECKED;
  const claims = [
    ...(venue.branchAge && isVerifiedAgeClaim(venue.branchAge) ? [venue.branchAge] : []),
    ...verifiedPrograms(venue).map(program => program.age),
  ];
  const sorted = claims.slice().sort((a, b) => a.minMonths! - b.minMonths! || a.maxMonths! - b.maxMonths!);
  const ranges = [...new Map(sorted.map(age => [`${age.minMonths}:${age.maxMonths}`, age])).values()];
  // Owner rule 2026-11-22 (follow-up): never undecided. When nothing is
  // verified, show the decided best-available range with a confirm-by-phone
  // note instead of shrugging.
  if (!ranges.length) return decidedAgeSummary(venue, lang);
  // One age format everywhere (2026-11-25): months up to 36, years past that,
  // and summary ranges stop at the under-5 ceiling.
  const verifiedLabel = lang === 'id' ? 'Usia terkonfirmasi' : 'Verified ages';
  if (ranges.length === 1) return `${verifiedLabel}: ${localizeAge(formatUnder5Range(ranges[0].minMonths!, ranges[0].maxMonths!), lang)}`;
  const merged = mergeAgeRanges(ranges.map(age => [age.minMonths!, age.maxMonths!]));
  const visible = merged.slice(0, 2).map(([lo, hi]) => localizeAge(formatUnder5Range(lo, hi), lang)).join(', ');
  return `${verifiedLabel}: ${visible}${merged.length > 2 ? (lang === 'id' ? ` +${merged.length - 2} lagi` : ` +${merged.length - 2} more`) : ''}`;
}

export function cardRatingSummary(venue: Venue, lang: 'en' | 'id' = 'en'): string {
  const review = venue.reviews;
  // Locked format (5 Dec 2026): star, number, count; unknown reads "Not recorded yet".
  if (!review || review.rating === null || !Number.isFinite(review.rating)) return lang === 'id' ? 'Belum tercatat' : 'Not recorded yet';
  const count = review.reviewCount;
  return `★ ${review.rating.toFixed(1)}${count !== null ? ` (${count})` : ''}${count !== null && count < 10 ? (lang === 'id' ? ' · sedikit penilaian' : ' · few ratings') : ''}`;
}

export function phoneHref(phone?: string): string | null {
  if (!phone || !/^\+?[\d\s().-]+$/.test(phone.trim())) return null;
  const number = phone.trim().replace(/[\s().-]/g, '');
  return /\d{5}/.test(number) ? `tel:${number}` : null;
}
