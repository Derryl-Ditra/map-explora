// Under-5 activities map: domain model (aligned with the research collection plan).
// "Under 5" means under 60 months.
// Honesty rules baked into the type system:
// - a branch offers MANY programs; each program has its own age range
// - a program's offering status at this branch is explicit: offered / not-offered /
//   unknown. Co-occurrence on a brand website never counts as branch offering.
// - brand-level program ages and branch-level confirmation are SEPARATE:
//   a chain accepting under-5s never proves this branch runs those classes
// - age matching is by exact months against program ranges; coarse UI age chips
//   are a presentation choice only, never the match logic (18/30-month cutoffs
//   must not be misclassified)
// - coordinates carry provenance; approximate area pins are not routable
// - no prices, schedules, reviews or availability unless separately verified
//   (prices live ONLY in priceListings below: each one carries its source,
//   source-kind label and check date, and is never a guaranteed current fee)

export type CoordinateSource =
  | "provider-address" // geocoded from the provider's own stated address
  | "maps-pin" // pin from a map listing
  | "area-approximate"; // approximate area centroid - NOT routable, shown as area only

export interface AgeClaim {
  minMonths: number | null; // null = bound unknown
  maxMonths: number | null;
  level: "brand" | "branch"; // brand program policy vs this branch confirmed
  verification: "provider-confirmed" | "listed-unconfirmed" | "unknown";
  providerAgeUrl?: string; // provider page stating the age range
  sourceCheckedAt: string | null; // ISO date the source was actually checked
  sourceConflict?: boolean; // two sources state different ranges; both claims shown, never matched
  // "Best available data" marker (owner rule 2026-11-22): shown on the card with
  // its basis. Set when a small source gap is settled with expert child-
  // development data (CDC/WHO/AAP) as the second opinion, or when general
  // brand-level data fills a branch-level gap. The claim keeps its own level
  // and verification; the marker only records that this is the best quality
  // data we could get, with its reason and check date.
  bestAvailable?: boolean;
  bestAvailableNote?: string; // plain-language basis: what conflicted or was missing and how it was settled
  bestAvailableUrl?: string; // expert reference or general source behind the settlement
}

export type OfferingStatus =
  | "offered" // a branch-level source explicitly lists this program here
  | "not-offered" // a branch-level source explicitly omits/excludes it
  | "unknown"; // no branch-level evidence either way

// A price read on an official page or third-party booking page.
// Missing sourceKind means partner for backward compatibility, never official.
export interface PriceListing {
  sourceKind?: "official" | "partner";
  note?: string; // conditions, exclusions, validity and uncertainty
  label: string; // what the price buys, e.g. "Gymnastics class, 60 min"
  amountIdr: number; // price in IDR as shown on the page
  amountIdrMax?: number; // upper bound when the page shows a price range
  unit: string; // e.g. "per session"
  listPriceIdr?: number; // struck-through list price on the page, if any
  source: string; // site name, e.g. "Traveloka"
  sourceUrl: string; // exact product page
  checkedAt: string; // ISO date the page was read
  schedule?: string; // slots shown on that page, verbatim summary
}

export interface VenueProgram {
  name: string; // the class/course, e.g. "Baby Gym", "Pre-Ballet"
  category?: string; // normalized: "Gym & Movement", "English & Language", ... (optional; dataset offerings do not carry per-class categories)
  offering: OfferingStatus;
  age: AgeClaim;
  term?: string; // dated term when the source schedule carries one
  note?: string; // source wording / boundary ambiguity, preserved verbatim
  noteUrl?: string; // provenance link for the note (e.g. official age-key page)
  noteKind?: "age-conflict" | "parent-review" | "class-details"; // explicit presentation kind; legacy sourceConflict defaults to age-conflict
  noteLabel?: string; // short human label for noteUrl, e.g. "Age key"
}

// One record per physical branch, never per brand.
export interface Venue {
  id: string;
  chain: string | null; // brand/chain name; null for independents
  branchName: string; // this branch, e.g. "Bintaro"
  categories: string[]; // union of categories of programs offered here
  address: string;
  area: string; // neighborhood, e.g. "Bintaro", "Kebayoran Baru"
  city: string; // Jakarta / Tangerang Selatan / Bogor / Depok / Bekasi / ...
  lat: number;
  lng: number;
  coordinateSource: CoordinateSource;
  caution?: string; // unresolved venue-identity conflict: blocks in-app routing, shown prominently
  branchAge?: AgeClaim; // optional branch-level statement ("classes from 6 months")
  programs: VenueProgram[]; // eligibility is derived from these, never flattened
  website?: string; // official links only
  instagram?: string;
  // Active-social verdict for the contact route (owner bar 2026-12-16: three posts in 60 days).
  // The handle itself stays in instagram/tiktok; this records only what the last check found.
  social?: { platform: "instagram" | "tiktok"; active: boolean; latestPost: string; checkedAt: string };
  tiktok?: string;
  phone?: string;
  phoneScope?: "shared-enquiry"; // omit for existing unspecified phone records
  // Opening hours as printed on the provider's own page for THIS branch (2026-11-26, owner yes).
  // text is language-neutral (e.g. "Mon-Sat 08:30-15:00"); never inferred, official-page hours carry no source field; source "google-maps" (owner reply "Go with your rec" relayed 2026-11-27, to be confirmed by the owner before merge) is read from the Maps listing and always labelled.
  openingHours?: { text: string; sourceUrl: string; checkedAt: string; kind?: "school"; source?: "google-maps" }; // kind "school" = the page prints school/office hours, not class times
  sourceUrl: string; // where this branch record came from
  lastCheckedAt: string | null; // ISO date this record was checked; null = never
  fitStatus: string; // raw verification status code from the reviewed dataset
  // (branch-confirmed-dated-term, branch-confirmed-live-undated,
  //  branch-category-confirmed-live-undated, branch-candidate-live-undated,
  //  official-chain-program, media-claimed, official-global-unverified-local,
  //  unvalidated-extraction, unknown)
  // Set when a record's stored ages/prices failed a verification pass: the UI
  // hides the numbers and shows one re-check line instead. The values stay in
  // the data (with their sources) and return to view once re-checked.
  pendingReverification?: string;
  notes?: string;
  // Short reviewed note shown on the card as plain muted text. Not a warning;
  // unresolved location or identity warnings belong in caution instead.
  cardNote?: string;
  // Is this branch still operating? Evidence-based, dated, with its source.
  // official-listed = on the brand's own published branch list or schedule page
  // partner-listed  = on a booking platform's provider page (Traveloka, Happy Kamper) AND an
  //                   active Google Maps listing, with no official brand list found. Owner decision
  //                   2026-11-11: partner + Maps evidence is enough to publish small brands.
  // maps-listed     = Google Maps place page not flagged closed and showing opening hours (no official list found)
  // not-confirmed   = no live evidence the branch operates; show as unconfirmed
  operatingStatus?: {
    state: "official-listed" | "partner-listed" | "maps-listed" | "not-confirmed";
    source?: string;
    checkedAt: string; // ISO date the source was read
  };
  // Trading status: has the branch been reported closed, and when was that last read?
  // Owner decision, 2026-12-14: three states, each shown with its read date, and none of them ever
  // claims the branch is open. closed = the source carries a closure label; no-closure-label = the
  // page was read and carries no closure label; unclear = the page could not be read. Absent means
  // no check has run yet, and nothing may be shown.
  openStatus?: {
    state: "closed" | "no-closure-label" | "unclear";
    source: string;
    checkedAt: string; // ISO date the source was read
    note?: string;
  };
  priceListings?: PriceListing[]; // sourced official/partner listings, never inferred tuition
  // Trial class / booking info for THIS branch (owner-approved field, 2026-12-06):
  // plain-language summary + the exact page it was read on + the read date.
  // Source-backed only; keyword mentions in notes never populate this field.
  trialBooking?: { text: string; textId?: string; sourceUrl: string; checkedAt: string };
  cardNoteSource?: string;
  cardNoteDate?: string; // real read date of the cardNote fact, when it differs from lastCheckedAt
  reviews?: ReviewSummary; // absent until branch-specific review evidence is collected
  distance?: number; // km, calculated at runtime
  eta?: number; // minutes, calculated at runtime
}

// Match rule (for the filter hook, documented here so UI cannot drift):
// a branch matches a child's age band only if at least one program with
// offering "offered" has a BRANCH-LEVEL provider-confirmed age claim whose
// [minMonths, maxMonths] intersects the band, or a branch-level branchAge
// claim (level "branch", provider-confirmed) intersects it. Brand/catalog
// ages never produce a confirmed match even when the offering is confirmed:
// a category trial button does not prove which age levels this branch runs.
// Intersection, not a single point, so 6-18mo still matches a 14-month-old.
// Brand-level claims alone NEVER match; they render as "confirm with branch".
// Unknown-age branches stay visible but outside the confirmed-fit results.

export interface ReviewSummary {
  rating: number | null; // e.g. 4.6; null when unavailable
  reviewCount: number | null;
  source: string; // e.g. "Google Maps"
  sourceUrl?: string; // link rendered only when present
  checkedAt: string; // ISO date the reviews were looked at (NOT review posted dates)
  ratingReadAt?: string; // ISO date rating and count were last re-read; themes and latestReview keep checkedAt
  praiseTagsReadAt?: string; // ISO date praiseThemes were taken from Google Maps topic tags (counts of reviews mentioning each); absent = themes came from the review sample
  sampleNote?: string; // bounded sample framing, e.g. "3 of 7 reviews visible"
  praiseThemes: string[]; // short paraphrased recurring themes, each evidence-backed
  complaintThemes: string[];
  // Reviewer support behind complaintThemes (2026-11-08 pulse): parallel array,
  // complaintThemeReviewers[i] = how many low-rated (<=3 star) customer reviews
  // matched complaintThemes[i]. Owner responses never count.
  complaintThemeReviewers?: number[];
  lowRatedCount?: number; // customer reviews rated <=3 stars in the collected window
  // Live-Maps review pulse (weekly data job). All optional: absent until collected.
  // Both fields come only from a sort=newest Maps review listing.
  latestReview?: {
    date: string; // exact ISO day, or ISO month (YYYY-MM) when approximate
    approximate?: boolean; // derived from a relative label ("a month ago"): month
    // precision only - relative wording never becomes an invented exact ISO day.
  };
  // Judged from the newest Maps reviews. Labeled only when the evidence backs
  // it; otherwise "insufficient". The UI re-verifies the evidence before
  // showing any label. Two accepted methods:
  // - "maps-sort-newest": bounded sample of 20; 10+ dated reviews spanning BOTH
  //   halves of [from, to], ISO-day bounds.
  // - "maps-window-3m-3m" (2026-11-08 job): current 3 months vs prior 3 months
  //   inside a 6-month window; 10+ dated reviews in the window AND 3+ in each
  //   3-month half; bounds are ISO months derived from relative labels, so
  //   approximate must be true. Relative wording never becomes an exact day.
  // Legacy claim field. The UI never trusts it: for the window method the
  // label is DERIVED in code from the stored per-half averages below.
  trend?: "improving" | "mixed" | "steady" | "worsening" | "insufficient";
  trendEvidence?: {
    method: "maps-sort-newest" | "maps-window-3m-3m"; // how the sample was taken; required so the rule is verifiable
    sampled: number; // dated reviews in the bounded sample or window
    from: string; // ISO day, or ISO month (YYYY-MM) when approximate
    to: string; // ISO day, or ISO month (YYYY-MM) when approximate
    approximate?: boolean; // bounds come from relative labels: month precision only
    olderHalf: number; // dated reviews in the older half (prior 3 months for the window method)
    newerHalf: number; // dated reviews in the newer half (current 3 months for the window method)
    // Window-method evidence, computed from the raw collected reviews. The
    // trend label is derived from these in code (see reviewPulse.ts):
    // diff = newerAvg - olderAvg; improving >= +0.3, worsening <= -0.3,
    // otherwise steady. Positive = 4-5 stars, negative = 1-3 stars.
    olderAvg?: number;
    newerAvg?: number;
    olderPositive?: number;
    olderNegative?: number;
    newerPositive?: number;
    newerNegative?: number;
    checkedAt?: string; // ISO day this pulse was collected (NOT review dates)
  };
}

export interface VenueFilterState {
  searchQuery: string;
  ageBand: import('../utils/ageBands').AgeBandId | null; // inclusive month range; null = any
  category: string; // "ALL" or a category present in the dataset
  area: string; // "ALL" or an area present in the dataset
}
