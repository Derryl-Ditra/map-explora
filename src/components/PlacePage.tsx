import Link from 'next/link';
import ReviewSnapshot from './ReviewSnapshot';
import GlanceTiles from './ui/GlanceTiles';
import {AppTopBar} from './AppChrome';
import PlaceBottomBar from './PlaceBottomBar';
import {comparisonPath} from '@/utils/comparePlaces';
import {buildMapsLink, canRouteVenue} from '@/utils/mapsLink';
import type { Venue, VenueProgram } from '@/types/venue';
import { venueName } from '@/utils/discovery';
import { verifiedPrograms, isVerifiedAgeClaim } from '@/utils/ageMatch';
import { decidedAgeRange, formatUnder5Range } from '@/utils/decideAge';
import { placeMapUrl, placePath, placeSchema, type PlaceLang } from '@/utils/placePages';
import './place-page.css';
import { hoursTextId, hoursLabel, hoursCaption } from '@/utils/openingHours';
import { trialFacts } from '@/utils/trialFacts';
import { placeText, placeRegion, publicProgramNote, publicCaution } from '@/utils/placeLanguage';
import { publicLocation } from '@/utils/publicLocation';
import { localizeTerm } from '@/utils/bilingual';
import { isDeadSourceUrl } from '@/data/deadLinks';
import { openStatusLine } from '@/utils/openStatus';
import { OPEN_STATUS_CHECKS } from '@/data/openStatus';
import { contactRoute, contactLabel } from '@/utils/contactRoute';
function fmtDate(iso:string,lang:string):string{const d=new Date(iso+'T00:00:00Z');return Number.isNaN(d.getTime())?iso:d.toLocaleDateString(lang==='id'?'id-ID':'en-GB',{day:'numeric',month:'short',year:'numeric'});}
function hostOf(url:string):string{try{return new URL(url).hostname.replace(/^www\./,'');}catch{return url;}}
const words=(lang:PlaceLang,en:string,id:string)=>lang==='id'?id:en;
// 2026-11-25 copy cut: one age format on place pages too - months to 36,
// years past that, summaries stop at the under-5 ceiling.
// A band that reaches past the directory's ceiling keeps its stated maximum and
// says so, instead of being cut to 59 months (holdout QC 2026-12-21).
const fmtRange=(lang:PlaceLang,min:number,max:number)=>max>59
 ? `${formatUnder5Range(min,max)} ${lang==='id'?'(rentang sumber)':'(source band)'}`
 : formatUnder5Range(min,max);
const hasRange=(p:VenueProgram)=>p.age.minMonths!==null&&p.age.maxMonths!==null;
// Real conflicts keep their note; provenance boilerplate does not render.
const keepsNote=(p:VenueProgram)=>!!(p.noteKind||p.age.sourceConflict);
export default function PlacePage({venue:v,lang}:{venue:Venue;lang:PlaceLang}) {
 const t=(en:string,id:string)=>words(lang,en,id);
 const routable=canRouteVenue(v),mapsAction=buildMapsLink(v),dirLabel=routable?t('Directions','Rute'):t('Search Maps','Cari di Maps'),dirAria=routable?t('Directions in Google Maps','Rute di Google Maps'):t('Search in Google Maps','Cari di Google Maps');
 const confirmed=verifiedPrograms(v);
 const decided=decidedAgeRange(v);
 const location=publicLocation(v,lang);
 const pending=!!v.pendingReverification;
 const openStatus=v.openStatus??OPEN_STATUS_CHECKS[v.id];
 const closedNow=openStatus?.state==='closed';
 const uncertain=v.programs.filter(p=>p.offering!=='not-offered'&&(p.age.minMonths??0)<60&&!confirmed.includes(p));
 // Identical note paragraphs render once per page.
 const seenNotes=new Set<string>();
 const noteOnce=(note?:string)=>{const t=publicProgramNote(note,lang);if(!t||seenNotes.has(t))return null;seenNotes.add(t);return <p>{t}</p>;};
 const isRestatedBrandNote=(note?:string)=>!!note&&note.startsWith("General brand data from the official ");
 // One check date per page: the most recent read behind the ages on it.
 const ageDates=[...confirmed.map(p=>p.age.sourceCheckedAt),...(v.branchAge?[v.branchAge.sourceCheckedAt]:[])].filter((d):d is string=>!!d).sort();
 const agesCheckedAt=ageDates.at(-1)||null;
 const sources=Array.from(new Map([
  {url:v.operatingStatus?.source || v.sourceUrl,date:v.operatingStatus?.checkedAt || v.lastCheckedAt,label:t('Branch listing','Daftar cabang')},
  ...v.programs.filter(p=>p.offering!=='not-offered').flatMap(p=>[{url:p.age.providerAgeUrl,date:p.age.sourceCheckedAt,label:'__host'},...(p.noteUrl?[{url:p.noteUrl,date:p.age.sourceCheckedAt,label:lang==='id'?'Sumber pembanding':p.noteLabel || p.name}]:[])]),
  ...(v.priceListings || []).map(p=>({url:p.sourceUrl,date:p.checkedAt,label:lang==='id'?'Sumber harga':p.source}))
 ].filter(s=>!!s.url&&!isDeadSourceUrl(s.url)).map(s=>s.label==='__host'?{...s,label:(()=>{try{return new URL(s.url!).hostname.replace(/^www\./,'');}catch{return s.url!;}})(),url:(()=>{try{return new URL(s.url!).origin===new URL(s.url!).href?s.url:s.url;}catch{return s.url;}})()}:s).map(s=>[(s.label+'|'+(s.date||'')),s])).values());
 if(v.website&&!isDeadSourceUrl(v.website)&&!sources.some(s=>s.url===v.website))sources.push({url:v.website,date:'',label:t('Provider website','Situs penyedia')});
 return <div className="place-page has-app-bottom" lang={lang}>
 <AppTopBar lang={lang} otherHref={placePath(v,lang==='id'?'en':'id')} mapHref={`/?shareLang=${lang}`} guidesHref={lang==='id'?'/id/activities/':'/activities/'} skip={{href:'#place-content',className:'place-skip'}}/>
 <Link className="app-back" href={`/?shareLang=${lang}`}>← {t('Map','Peta')}</Link>
 <main id="place-content">
 <header className="place-header"><p className="place-eyebrow">{placeRegion(v.city,v.area)}</p><h1>{venueName(v)}</h1><div className="place-actions"><a className="place-primary" href={mapsAction} aria-label={dirAria}>{dirLabel}</a>{v.phone&&<a className="place-secondary" href={'tel:'+v.phone.replace(/[^+0-9]/g,'')}>{t('Call','Telepon')}</a>}<Link className="place-secondary" href={comparisonPath(lang,v.id)}>{t('Compare this place','Bandingkan tempat ini')}</Link><a className="place-secondary" href={placeMapUrl(v,lang)}>{t('On the map','Di peta')}</a></div></header>
 {/* Answer first (design language v5, decided 5 Dec 2026): confirmed age, price and trial lead the page. Hidden while re-checked. */}
 {!pending&&!closedNow&&<GlanceTiles venue={v} lang={lang}/>}
 {openStatus?.state==='closed'&&<section className="place-warning"><h2>{t('Reported closed','Dilaporkan tutup')}</h2><p>{openStatusLine(openStatus,lang)}</p><p>{t('Class ages, fees and trial details are hidden while the branch is reported closed.','Usia kelas, biaya dan info kelas coba disembunyikan selama cabang dilaporkan tutup.')}</p><p>{isDeadSourceUrl(openStatus.source)?<span>{hostOf(openStatus.source)}</span>:<a href={openStatus.source}>{hostOf(openStatus.source)}</a>} · {t('Read','Dibaca')} {fmtDate(openStatus.checkedAt,lang)}</p></section>}
 {v.caution&&<section className="place-warning"><h2>{t('Check before travelling','Sebelum berangkat')}</h2><p>{publicCaution(v.caution,lang)}</p></section>}
 <div className="place-columns"><div hidden={closedNow}>
 <section className="place-section"><h2>{t('Classes and ages','Kelas dan usia')}</h2>
 {pending?<p>{t('Class ages and fees are being re-checked against the provider.','Usia kelas dan biaya sedang dicek ulang ke penyedia.')}</p>
 :confirmed.length?<><ul className="place-class-list">{confirmed.map((p,i)=><li key={i}><span>{p.name}</span><span className="place-age">{fmtRange(lang,p.age.minMonths!,p.age.maxMonths!)}</span></li>)}</ul>{(()=>{const notes=confirmed.flatMap(p=>[p.term?<p key={'t'+p.name}><strong>{p.name}:</strong> {localizeTerm(p.term,lang)}</p>:null,noteOnce(p.note),p.age.bestAvailable&&!isRestatedBrandNote(p.age.bestAvailableNote)?noteOnce(p.age.bestAvailableNote):null]).filter(Boolean);return notes.length>0?<details className="place-notes"><summary>{t('Notes on these ages','Catatan usia')}</summary>{notes}</details>:null;})()}</>:v.branchAge&&isVerifiedAgeClaim(v.branchAge)?<article className="place-class"><h3>{t('Branch age range','Rentang usia cabang')}</h3><p>{fmtRange(lang,v.branchAge.minMonths!,v.branchAge.maxMonths!)}</p>{!isDeadSourceUrl(v.branchAge.providerAgeUrl)&&<a href={v.branchAge.providerAgeUrl}>{t('Class source','Sumber kelas')}</a>}</article>:<p>{decided.confidence==='general'?t('Ages not published. Confirm by phone first.','Usia belum dipublikasikan. Konfirmasi lewat telepon dulu.'):t(`Class ages are not confirmed for this branch. ${decided.confidence==='brand'?'Brand':'Listed'} data suggests ${formatUnder5Range(decided.minMonths,decided.maxMonths)}. Confirm by phone first.`,`Usia kelas di cabang ini belum terkonfirmasi. Data ${decided.confidence==='brand'?'brand':'tercatat'} menunjukkan ${decided.minMonths} sampai ${decided.maxMonths>59?'di bawah 5 tahun':`${decided.maxMonths} bulan`}. Konfirmasi lewat telepon dulu.`)}</p>}
 {!pending&&(confirmed.length>0||(v.branchAge&&isVerifiedAgeClaim(v.branchAge)))&&<p className="place-caption">{agesCheckedAt?t(`Checked ${fmtDate(agesCheckedAt,lang)}. Confirm class and fee with the branch before going.`,`Dibaca ${fmtDate(agesCheckedAt,lang)}. Konfirmasi kelas dan biaya ke cabang sebelum berangkat.`):t('Confirm class and fee with the branch before going.','Konfirmasi kelas dan biaya ke cabang sebelum berangkat.')}</p>}
 {!pending&&confirmed.length>0&&uncertain.length>0&&!uncertain.some(keepsNote)&&<p className="place-caption">{t(`Also listed, not confirmed for this branch: ${uncertain.length} ${uncertain.length===1?'class':'classes'}. Confirm by phone first.`,`Juga tercantum, belum terkonfirmasi untuk cabang ini: ${uncertain.length} kelas. Konfirmasi lewat telepon dulu.`)}</p>}
 {!pending&&uncertain.length>0&&uncertain.some(keepsNote)&&<div className="place-warning"><h3>{t('Needs confirmation','Perlu konfirmasi')}</h3><p>{t('Listed, but not confirmed for this branch.','Tercatat, tetapi belum terkonfirmasi untuk cabang ini.')}</p><ul>{uncertain.map((p,i)=><li key={i}>{p.name}{hasRange(p)?` · ${fmtRange(lang,p.age.minMonths!,p.age.maxMonths!)}`:''}{p.term?` · ${localizeTerm(p.term,lang)}`:''}</li>)}</ul>{uncertain.filter(keepsNote).length>0&&<details className="place-notes"><summary>{t('Why','Mengapa')}</summary>{uncertain.filter(keepsNote).map((p,i)=><div key={i}><strong>{p.name}</strong>{noteOnce(p.note)}{p.age.bestAvailable&&!isRestatedBrandNote(p.age.bestAvailableNote)&&noteOnce(p.age.bestAvailableNote)}</div>)}</details>}</div>}
</section>
 {(()=>{const facts=trialFacts(v,lang);return facts.length>0&&<section className="place-section"><h2>{t('Trial and booking','Trial dan pemesanan')}</h2>{facts.map((f,i)=><article className="place-class" key={i}><p>{f.text}</p>{f.sourceUrl&&!isDeadSourceUrl(f.sourceUrl)&&<a href={f.sourceUrl}>{hostOf(f.sourceUrl)}</a>}<p className="place-caption">{t('Read','Dibaca')}: {f.date?fmtDate(f.date,lang):t('not dated','tanpa tanggal')}</p></article>)}</section>;})()}
 <section className="place-section"><h2>{t('Recorded prices','Biaya yang ditemukan')}</h2>{pending?<p>{t('Fees are being re-checked against the provider.','Biaya sedang dicek ulang ke penyedia.')}</p>:v.priceListings?.length?v.priceListings.map((p,i)=><article className="place-price" key={i}><h3>{p.listPriceIdr?<s className="fee-old">{'Rp\u00A0'}{p.listPriceIdr.toLocaleString('id-ID')}</s>:null}<span className="fee-nowrap">{'Rp\u00A0'}{p.amountIdr.toLocaleString('id-ID')}{p.amountIdrMax?'\u2013'+p.amountIdrMax.toLocaleString('id-ID'):''}</span>{p.listPriceIdr?<span className="promo-tag">{t('promo','promo')}</span>:null} <span>{placeText(p.unit,lang,'per rincian sumber')}</span></h3><p>{placeText(p.label,lang,'Lihat rincian produk di sumber')}{p.sourceKind==='official'?'':t(' (partner listing)',' (daftar mitra)')}</p>{p.note&&p.note.split('; ').slice(0,2).map((row,ri)=>placeText(row,lang)&&<p key={ri}>{placeText(row,lang)}</p>)}{placeText(p.schedule,lang)&&<p>{placeText(p.schedule,lang)}</p>}{!isDeadSourceUrl(p.sourceUrl)&&<a href={p.sourceUrl}>{lang==='id'?'Lihat sumber harga':p.source}</a>}<p className="place-caption">{t('Read','Dibaca')}: {fmtDate(p.checkedAt,lang)}</p></article>):<p>{t('No prices published. Confirm fees by phone first.','Harga belum dipublikasikan. Konfirmasi biaya lewat telepon dulu.')}</p>}</section>
 </div><aside>
 <section className="place-section"><h2>{t('Plan a visit','Rencana kunjungan')}</h2><dl><dt>{location.areaOnly?t('Area / venue (not a street address)','Area / tempat (bukan alamat jalan)'):t('Address','Alamat')}</dt><dd>{location.address}{location.notice&&<p>{location.notice}</p>}{location.source&&<p><a href={location.source}>{t('Location source','Sumber lokasi')}</a> · {t('Read','Dibaca')} {fmtDate(location.checkedAt,lang)}</p>}</dd><dt>{v.phoneScope==='shared-enquiry'?t('Chain enquiry line, not this branch','Nomor pusat, bukan khusus cabang ini'):t('Branch phone','Telepon cabang')}</dt><dd>{v.phone?<a href={'tel:'+v.phone.replace(/[^+0-9]/g,'')}>{v.phone}</a>:t('Not recorded','Belum tersedia')}</dd>{v.openingHours&&<><dt>{t(hoursLabel(v.openingHours.kind,'en',v.openingHours.source),hoursLabel(v.openingHours.kind,'id',v.openingHours.source))}</dt><dd>{t(v.openingHours.text,hoursTextId(v.openingHours.text))}<p><a href={v.openingHours.sourceUrl}>{v.openingHours.source==='google-maps'?t('From Google Maps','Dari Google Maps'):t('Official site','Situs resmi')}</a> · {t('Read','Dibaca')} {fmtDate(v.openingHours.checkedAt,lang)}</p>{hoursCaption(v.openingHours.source,lang)&&<p>{hoursCaption(v.openingHours.source,lang)}</p>}</dd></>}{(()=>{const route=contactRoute(v);if(!route)return null;const label=contactLabel(route.kind,lang);return <><dt>{t('Contact','Kontak')}</dt><dd><a href={route.url} rel="nofollow">{label}</a>{v.social&&!v.social.active&&<p>{t(`Last post on the provider's social account: ${fmtDate(v.social.latestPost,lang)}.`,`Unggahan terakhir di akun sosial penyedia: ${fmtDate(v.social.latestPost,lang)}.`)}</p>}</dd></>;})()}<dt>{t('Listing evidence','Status bukti')}</dt><dd>{v.operatingStatus?.state==='partner-listed'?t('Partner listing plus Maps evidence','Listing mitra dan bukti Maps'):t('Branch listed on the provider\'s official page','Cabang tercantum di halaman resmi penyedia')}</dd>{openStatus&&!closedNow&&<><dt>{t('Operating status','Status operasional')}</dt><dd>{openStatusLine(openStatus,lang)}<p>{isDeadSourceUrl(openStatus.source)?<span>{hostOf(openStatus.source)}</span>:<a href={openStatus.source}>{hostOf(openStatus.source)}</a>} · {t('Read','Dibaca')} {fmtDate(openStatus.checkedAt,lang)}</p></dd></>}</dl></section>
 <section className="place-section"><h2>{t('Online reviews','Ulasan daring')}</h2><ReviewSnapshot venue={v} lang={lang}/></section>
 {sources.length>0&&<section className="place-section"><h2>{t('Sources and dates','Sumber dan tanggal')}</h2><ul className="place-sources">{sources.map(s=><li key={s.url}><a href={s.url}>{s.label}</a><span className="place-caption">{s.date ? fmtDate(s.date,lang) : t('Date not recorded','Tanggal belum tercatat')}</span></li>)}</ul></section>}
 </aside></div>
 {!routable&&<p className="place-caption">{t('Approximate location. Confirm the venue before travelling.','Lokasi perkiraan. Pastikan tempatnya sebelum berangkat.')}</p>}
 <footer className="place-footer"><div className="place-actions"><a className="place-primary" href={mapsAction} aria-label={dirAria}>{dirLabel}</a></div></footer>
 </main><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(placeSchema(v,lang)).replace(/</g,'\\u003c')}}/>
  <PlaceBottomBar venue={v} lang={lang}/>
</div>;
}
