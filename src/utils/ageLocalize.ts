// Age text is built from English unit words in shared utilities. The map home
// swaps only the unit words, so numbers and ranges stay exactly as computed.
export function localizeAge(text: string, lang: "en" | "id"): string {
  if (lang !== "id") return text;
  return text.replace(/\b(mo|yrs|yr)\b/g, (u) => (u === "mo" ? "bln" : "thn")).replace(/ to /g, " sampai ");
}

export const BAND_STAGE_ID: Record<string, string> = {
  "Early exploration": "Mulai menjelajah",
  "Sitting and moving": "Duduk dan bergerak",
  "First steps": "Langkah pertama",
  "Words and pretend play": "Kata pertama dan bermain peran",
  "Running and talking": "Berlari dan bicara",
  "Preschool play": "Bermain prasekolah",
};
