import Link from 'next/link';
import {VENUES} from '@/data/venues';
import {placePageInventory, placePath} from '@/utils/placePages';
import {venueName, SITE_URL} from '@/utils/discovery';
import {displayCity} from '@/utils/placeLanguage';
import {type Lang, prefix} from '@/utils/bilingual';
import type {Venue} from '@/types/venue';

const idr = new Intl.NumberFormat('id-ID');

// A trial fact is the source-backed trialBooking field first (structured,
// dated; 2026-12-06), else a cardNote that itself mentions a trial (shown
// whole, as stored), or a priceListings row whose own label says it is a
// trial. Trial terms are never inferred from anything else (2026-11-30,
// owner pick 3 from the 29 Nov brief: MacBase-style deals page, applied as
// a free-trials guide).
function langOf(tb: NonNullable<Venue['trialBooking']>, lang: Lang): string { return lang === 'id' && tb.textId ? tb.textId : tb.text; }
function trialFacts(v: Venue, lang: Lang): {text: string; date: string | null}[] {
  const facts: {text: string; date: string | null}[] = [];
  if (v.trialBooking) facts.push({text: langOf(v.trialBooking, lang), date: v.trialBooking.checkedAt});
  if (v.cardNote && (v.trialBooking || /trial/i.test(v.cardNote))) facts.push({text: v.cardNote, date: v.lastCheckedAt});
  for (const p of v.priceListings ?? [])
    if (/trial/i.test(p.label))
      facts.push({text: `${p.label}: Rp${idr.format(p.amountIdr)} ${p.unit} (${p.source})`, date: p.checkedAt});
  return facts;
}

export default function FreeTrials({lang}: {lang: Lang}) {
  const t = (en: string, id: string) => (lang === 'id' ? id : en);
  const visible = placePageInventory(VENUES);
  const withTrials = visible.filter((v) => trialFacts(v, lang).length > 0);
  const brands = new Map<string, Venue[]>();
  for (const v of withTrials) {
    const key = v.chain || v.branchName;
    if (!brands.has(key)) brands.set(key, []);
    brands.get(key)!.push(v);
  }
  const sections = [...brands.entries()].sort(
    (a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0])
  );
  return (
    <div className="fee-guide">
      <p>
        {t(
          `${withTrials.length} branches from ${sections.length} providers publish a free trial class or a paid trial package. Terms below are quoted from each provider's own page or booking partner, with the date the source was last read.`,
          `${withTrials.length} cabang dari ${sections.length} penyedia mempublikasikan kelas coba gratis atau paket coba berbayar. Ketentuan di bawah dikutip dari halaman resmi penyedia atau mitra pemesanan, dengan tanggal terakhir sumber dibaca.`
        )}
      </p>
      <aside className="fee-guide-limit">
        <strong>{t('Confirm before you go', 'Konfirmasi sebelum berangkat')}</strong>
        <p>
          {t(
            'Trial slots fill up and terms change. Age fit, schedules and booking routes are set by the provider: confirm with the branch first. A free trial does not confirm which ages this branch accepts; check the place page for age evidence.',
            'Kuota coba bisa penuh dan ketentuan bisa berubah. Kecocokan usia, jadwal dan cara daftar ditentukan penyedia: konfirmasi ke cabang dulu. Kelas coba gratis tidak membuktikan usia yang diterima cabang; cek halaman tempat untuk sumber usia.'
          )}
        </p>
      </aside>
      {sections.map(([brand, list]) => {
        const facts: {text: string; date: string | null}[] = [];
        for (const v of list)
          for (const f of trialFacts(v, lang))
            if (!facts.some((x) => x.text === f.text)) facts.push(f);
        const cities = [...new Set(list.map((v) => displayCity(v.city)))].sort(
          (x, y) =>
            list.filter((v) => displayCity(v.city) === y).length -
              list.filter((v) => displayCity(v.city) === x).length ||
            x.localeCompare(y)
        );
        return (
          <section key={brand}>
            <h2>
              {brand} <span>({list.length} {t(list.length === 1 ? 'place' : 'places', 'tempat')})</span>
            </h2>
            {facts.map((f) => (
              <p key={f.text}>
                {f.text}{' '}
                <small>
                  {t('Read', 'Dibaca')}: {f.date ?? t('not dated', 'tanpa tanggal')}
                </small>
              </p>
            ))}
            <div className="venue-groups">
              {cities.map((city, i) => {
                const rows = list.filter((v) => displayCity(v.city) === city);
                return (
                  <details key={city} open={i === 0}>
                    <summary>
                      {city} <span>({rows.length})</span>
                    </summary>
                    <ul className="venue-list">
                      {rows.map((v) => (
                        <li key={v.id}>
                          <h3>{venueName(v)}</h3>
                          <p>
                            {displayCity(v.city).trim().toLowerCase() === v.area.trim().toLowerCase()
                              ? v.area
                              : `${v.area} · ${displayCity(v.city)}`}
                          </p>
                          <div className="links">
                            <Link href={placePath(v, lang)}>
                              {t('Place details and sources', 'Rincian tempat dan sumber')}
                            </Link>
                            <a href={`${SITE_URL}/?venue=${encodeURIComponent(v.id)}`}>
                              {t('View on the map', 'Lihat di peta')}
                            </a>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </details>
                );
              })}
            </div>
          </section>
        );
      })}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: t('Free trial classes for under 5s in Jabodetabek', 'Kelas coba gratis untuk anak di bawah 5 tahun di Jabodetabek'),
            url: `${SITE_URL}${prefix(lang)}/for/free-trials/`,
            numberOfItems: withTrials.length,
            itemListOrder: 'https://schema.org/ItemListUnordered',
            itemListElement: withTrials.map((v, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              item: {'@type': 'Place', name: venueName(v), url: `${SITE_URL}${placePath(v, lang)}`},
            })),
          }).replace(/</g, '\\u003c'),
        }}
      />
    </div>
  );
}
