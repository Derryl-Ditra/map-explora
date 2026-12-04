"use client";
import { homeText, setHomeLang, type HomeLang } from "@/utils/homeLang";

// One EN | ID segmented control, used on the map and inside the list sheet.
export default function LangSwitch({ lang, compact = false }: { lang: HomeLang; compact?: boolean }) {
  return (
    <div role="group" aria-label={homeText(lang, "langSwitch")} className={`flex rounded-full bg-white border border-[#e7e0d4] overflow-hidden ${compact ? "" : "shadow-md"}`}>
      {(["en", "id"] as const).map((l) => (
        <button key={l} type="button" aria-pressed={lang === l} onClick={() => setHomeLang(l)} className={`min-h-11 px-4 text-[1rem] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-[#1a7a4a] ${lang === l ? "bg-[#1a7a4a] text-white" : "text-[#4a443c] hover:text-[#221d18]"}`}>
          {l === "en" ? "EN" : "ID"}
        </button>
      ))}
    </div>
  );
}
